import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

// POST /api/bookings - Creates a new booking
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const { scheduleId } = await request.json();
    if (!scheduleId) {
      return NextResponse.json({ error: 'Schedule ID is required' }, { status: 400 });
    }

    // Using a transaction to ensure atomicity of read and write operations
    const newBooking = await prisma.$transaction(async (tx) => {
      // 1. Find the schedule and its bus capacity
      const schedule = await tx.schedule.findUnique({
        where: { id: scheduleId },
        include: { bus: true },
      });

      if (!schedule) {
        throw new Error('Schedule not found.');
      }

      // 2. Count current bookings for this schedule
      const bookingCount = await tx.booking.count({
        where: { scheduleId: scheduleId },
      });

      // 3. Check for available seats
      if (bookingCount >= schedule.bus.capacity) {
        throw new Error('This shuttle is fully booked.');
      }

      // 4. Check if the user already booked this schedule
      // This is also enforced by the schema's unique constraint, but this provides a cleaner error.
      const existingBooking = await tx.booking.findFirst({
          where: { userId: userId, scheduleId: scheduleId }
      });

      if (existingBooking) {
          throw new Error('You have already booked this shuttle.');
      }

      // 5. Create the new booking
      const createdBooking = await tx.booking.create({
        data: {
          userId: userId,
          scheduleId: scheduleId,
          qrCode: uuidv4(), // Generate a unique QR code
          status: 'CONFIRMED',
        },
      });

      return createdBooking;
    });

    return NextResponse.json(newBooking, { status: 201 });
  } catch (error: any) {
    // The transaction will automatically roll back on any thrown error.
    // We catch the error to provide a user-friendly message.
    if (error.message.includes('fully booked') || error.message.includes('already booked')) {
        return NextResponse.json({ error: error.message }, { status: 409 }); // 409 Conflict
    }

    // Handle unique constraint error from database as a fallback
    if ((error as any).code === 'P2002') {
        return NextResponse.json({ error: 'You have already booked this shuttle.' }, { status: 409 });
    }

    console.error("Booking Error:", error);
    return NextResponse.json({ error: 'Failed to create booking.' }, { status: 500 });
  }
}
