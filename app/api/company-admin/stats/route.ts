import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/company-admin/stats - Fetches usage stats for the admin's company
export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'COMPANY_ADMIN' || !session.user.companyId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { companyId } = session.user;

  try {
    // 1. Total employees
    const totalEmployees = await prisma.user.count({
      where: { companyId, role: 'EMPLOYEE' },
    });

    // 2. Total bookings
    const totalBookings = await prisma.booking.count({
      where: { user: { companyId } },
    });

    // 3. Bookings in the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentBookings = await prisma.booking.count({
      where: {
        user: { companyId },
        createdAt: { gte: sevenDaysAgo },
      },
    });

    // 4. Most popular route
    const popularRoute = await prisma.booking.groupBy({
        by: ['scheduleId'],
        where: { user: { companyId } },
        _count: { scheduleId: true },
        orderBy: { _count: { scheduleId: 'desc' } },
        take: 1,
    });

    let mostPopularRouteName = 'N/A';
    if(popularRoute.length > 0) {
        const schedule = await prisma.schedule.findUnique({
            where: { id: popularRoute[0].scheduleId },
            include: { route: true }
        });
        if(schedule) {
            mostPopularRouteName = schedule.route.name;
        }
    }

    const stats = {
      totalEmployees,
      totalBookings,
      recentBookings,
      mostPopularRouteName,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching company stats:', error);
    return NextResponse.json({ error: 'Error fetching stats' }, { status: 500 });
  }
}
