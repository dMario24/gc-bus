import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

type PrismaTransactionClient = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use'
>;

export async function handleRewardLogic(userId: string, tx: PrismaTransactionClient) {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const lastBoarding = await tx.booking.findFirst({
        where: {
            userId: userId,
            status: 'BOARDED',
            schedule: {
                departureTime: {
                    lt: today,
                },
            },
        },
        orderBy: { schedule: { departureTime: 'desc' } },
        include: { schedule: true }
    });

    let newConsecutiveDays = 1;
    if (lastBoarding) {
        const lastBoardingDate = new Date(lastBoarding.schedule.departureTime);
        lastBoardingDate.setHours(0, 0, 0, 0);

        if (lastBoardingDate.getTime() === yesterday.getTime()) {
            newConsecutiveDays = user.consecutiveDays + 1;
        }
    }

    if (newConsecutiveDays >= 5) {
        await tx.coupon.create({
            data: {
                userId: userId,
                code: `REWARD-${uuidv4().substring(0, 8)}`,
                description: '5-Day Consecutive Boarding Reward!',
                expiresAt: new Date(today.getFullYear(), today.getMonth() + 3, today.getDate()),
            }
        });
        await tx.user.update({
            where: { id: userId },
            data: { consecutiveDays: 0 }
        });
    } else {
        await tx.user.update({
            where: { id: userId },
            data: { consecutiveDays: newConsecutiveDays }
        });
    }
}
