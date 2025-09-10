import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/schedules - Fetches all schedules with related route and bus info
export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        route: true, // Include the related Route object
        bus: true,   // Include the related Bus object
      },
      orderBy: { departureTime: 'asc' },
    });
    return NextResponse.json(schedules);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching schedules' }, { status: 500 });
  }
}

// POST /api/schedules - Creates a new schedule
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { routeId, busId, departureTime, dayOfWeek } = await request.json();
    if (!routeId || !busId || !departureTime || dayOfWeek === undefined) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const newSchedule = await prisma.schedule.create({
      data: {
        routeId,
        busId,
        departureTime: new Date(departureTime),
        dayOfWeek: Number(dayOfWeek),
      },
    });
    return NextResponse.json(newSchedule, { status: 201 });
  } catch (error) {
    console.error("Error creating schedule:", error);
    return NextResponse.json({ error: 'Error creating schedule' }, { status: 500 });
  }
}
