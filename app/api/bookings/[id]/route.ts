import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { id: string };
}

// DELETE /api/bookings/[id] - Cancels (deletes) a booking
export async function DELETE(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const userId = session.user.id;
  const bookingId = params.id;

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { schedule: true },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Authorization check: ensure the user owns this booking
    if (booking.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Time-based cancellation check (30 minutes before departure)
    const departureTime = new Date(booking.schedule.departureTime);
    const now = new Date();
    const timeDiffMinutes = (departureTime.getTime() - now.getTime()) / (1000 * 60);

    if (timeDiffMinutes < 30) {
      return NextResponse.json(
        { error: 'Cancellation is not allowed within 30 minutes of departure.' },
        { status: 403 }
      );
    }

    // All checks passed, delete the booking
    await prisma.booking.delete({
      where: { id: bookingId },
    });

    return new NextResponse(null, { status: 204 }); // Success, no content
  } catch (error) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json({ error: 'Error cancelling booking' }, { status: 500 });
  }
}
