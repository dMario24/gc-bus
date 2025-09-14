import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/public/schedules - Fetches all schedules for any authenticated user
export async function GET() {
  const session = await getServerSession(authOptions);
  // Any logged-in user can view schedules.
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        route: true,
        bus: true,
        _count: { // Count existing bookings for this schedule
          select: { bookings: true },
        },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { departureTime: 'asc' }],
    });

    // Add remaining seats information to each schedule
    const schedulesWithSeats = schedules.map(schedule => ({
        ...schedule,
        remainingSeats: schedule.bus.capacity - schedule._count.bookings,
    }));

    return NextResponse.json(schedulesWithSeats);
  } catch (error) {
    console.error("Error fetching public schedules:", error);
    return NextResponse.json({ error: 'Error fetching schedules' }, { status: 500 });
  }
}
