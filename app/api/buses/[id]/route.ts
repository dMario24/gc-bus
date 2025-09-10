import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { id: string };
}

// PUT /api/buses/[id] - Updates a bus
export async function PUT(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { licensePlate, capacity } = await request.json();
    if (!licensePlate || capacity === undefined) {
      return NextResponse.json({ error: 'License plate and capacity are required' }, { status: 400 });
    }

    const updatedBus = await prisma.bus.update({
      where: { id: params.id },
      data: {
        licensePlate,
        capacity: Number(capacity),
      },
    });
    return NextResponse.json(updatedBus);
  } catch (error) {
    if ((error as any).code === 'P2002') {
      return NextResponse.json({ error: 'A bus with this license plate already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Error updating bus' }, { status: 500 });
  }
}

// DELETE /api/buses/[id] - Deletes a bus
export async function DELETE(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Check if the bus is associated with any schedules
    const schedulesCount = await prisma.schedule.count({
      where: { busId: params.id },
    });

    if (schedulesCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete bus with active schedules. Please delete schedules first.' },
        { status: 409 }
      );
    }

    await prisma.bus.delete({
      where: { id: params.id },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting bus' }, { status: 500 });
  }
}
