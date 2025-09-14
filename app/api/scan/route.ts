import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { handleRewardLogic } from '@/lib/rewards';

// POST /api/scan - Simulates a driver scanning a QR code
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  // Protected for OPS_ADMIN to simulate a trusted driver's device
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { qrCode } = await request.json();
    if (!qrCode) {
      return NextResponse.json({ error: 'QR Code is required' }, { status: 400 });
    }

    const updatedBooking = await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
            where: { qrCode },
        });

        if (!booking) {
            throw new Error('Invalid QR Code. Booking not found.');
        }

        if (booking.status === 'BOARDED') {
            throw new Error('This ticket has already been used.');
        }

        if (booking.status === 'CANCELLED') {
            throw new Error('This booking was cancelled.');
        }

        const updated = await tx.booking.update({
            where: { id: booking.id },
            data: { status: 'BOARDED' },
        });

        // After successful boarding, trigger reward logic
        await handleRewardLogic(booking.userId, tx);

        return updated;
    });

    return NextResponse.json({ message: 'Boarding successful!', booking: updatedBooking });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
