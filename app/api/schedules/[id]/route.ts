import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { id: string };
}

// PUT /api/schedules/[id] - Updates a schedule
export async function PUT(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { routeId, busId, departureTime, dayOfWeek } = await request.json();
    if (!routeId || !busId || !departureTime || dayOfWeek === undefined) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const updatedSchedule = await prisma.schedule.update({
      where: { id: params.id },
      data: {
        routeId,
        busId,
        departureTime: new Date(departureTime),
        dayOfWeek: Number(dayOfWeek),
      },
    });
    return NextResponse.json(updatedSchedule);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating schedule' }, { status: 500 });
  }
}

// DELETE /api/schedules/[id] - Deletes a schedule
export async function DELETE(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Before deleting a schedule, check for existing bookings.
    // This prevents orphaning booking records.
    const bookingCount = await prisma.booking.count({
      where: { scheduleId: params.id },
    });

    if (bookingCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete schedule with active bookings. Please notify users and handle bookings first.' },
        { status: 409 }
      );
    }

    await prisma.schedule.delete({
      where: { id: params.id },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting schedule' }, { status: 500 });
  }
}
