import { handleRewardLogic } from './rewards';

// Mock Prisma transaction client
const mockTx = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  booking: {
    findFirst: jest.fn(),
  },
  coupon: {
    create: jest.fn(),
  },
};

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});

describe('handleRewardLogic', () => {
  const userId = 'test-user-id';
  const today = new Date();
  const yesterday = new Date(new Date().setDate(today.getDate() - 1));
  const twoDaysAgo = new Date(new Date().setDate(today.getDate() - 2));

  it('should set consecutiveDays to 1 for a first-time boarding', async () => {
    mockTx.user.findUnique.mockResolvedValue({ id: userId, consecutiveDays: 0 });
    mockTx.booking.findFirst.mockResolvedValue(null); // No previous boardings

    await handleRewardLogic(userId, mockTx as any);

    expect(mockTx.user.update).toHaveBeenCalledWith({
      where: { id: userId },
      data: { consecutiveDays: 1 },
    });
    expect(mockTx.coupon.create).not.toHaveBeenCalled();
  });

  it('should increment consecutiveDays for a boarding on the next day', async () => {
    mockTx.user.findUnique.mockResolvedValue({ id: userId, consecutiveDays: 2 });
    mockTx.booking.findFirst.mockResolvedValue({ schedule: { departureTime: yesterday } });

    await handleRewardLogic(userId, mockTx as any);

    expect(mockTx.user.update).toHaveBeenCalledWith({
      where: { id: userId },
      data: { consecutiveDays: 3 },
    });
    expect(mockTx.coupon.create).not.toHaveBeenCalled();
  });

  it('should reset consecutiveDays to 1 if the last boarding was not yesterday', async () => {
    mockTx.user.findUnique.mockResolvedValue({ id: userId, consecutiveDays: 3 });
    mockTx.booking.findFirst.mockResolvedValue({ schedule: { departureTime: twoDaysAgo } });

    await handleRewardLogic(userId, mockTx as any);

    expect(mockTx.user.update).toHaveBeenCalledWith({
      where: { id: userId },
      data: { consecutiveDays: 1 },
    });
    expect(mockTx.coupon.create).not.toHaveBeenCalled();
  });

  it('should issue a coupon and reset consecutiveDays to 0 when reaching 5 days', async () => {
    mockTx.user.findUnique.mockResolvedValue({ id: userId, consecutiveDays: 4 });
    mockTx.booking.findFirst.mockResolvedValue({ schedule: { departureTime: yesterday } });

    await handleRewardLogic(userId, mockTx as any);

    // Check for coupon creation
    expect(mockTx.coupon.create).toHaveBeenCalled();
    expect(mockTx.coupon.create).toHaveBeenCalledWith(
        expect.objectContaining({
            data: expect.objectContaining({
                userId: userId,
                description: '5-Day Consecutive Boarding Reward!',
            })
        })
    );

    // Check for counter reset
    expect(mockTx.user.update).toHaveBeenCalledWith({
      where: { id: userId },
      data: { consecutiveDays: 0 },
    });
  });
});
