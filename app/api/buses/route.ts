import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/buses - Fetches all buses
export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const buses = await prisma.bus.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(buses);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching buses' }, { status: 500 });
  }
}

// POST /api/buses - Creates a new bus
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { licensePlate, capacity } = await request.json();
    if (!licensePlate || capacity === undefined) {
      return NextResponse.json({ error: 'License plate and capacity are required' }, { status: 400 });
    }

    const newBus = await prisma.bus.create({
      data: {
        licensePlate,
        capacity: Number(capacity),
      },
    });
    return NextResponse.json(newBus, { status: 201 });
  } catch (error) {
    // Handle potential unique constraint violation for licensePlate
    if ((error as any).code === 'P2002') {
      return NextResponse.json({ error: 'A bus with this license plate already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Error creating bus' }, { status: 500 });
  }
}
