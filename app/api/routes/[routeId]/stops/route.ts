import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { routeId: string };
}

// POST /api/routes/[routeId]/stops - Creates a new stop for a route
export async function POST(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { name, order } = await request.json();
    if (!name || order === undefined) {
      return NextResponse.json({ error: 'Name and order are required' }, { status: 400 });
    }

    const newStop = await prisma.stop.create({
      data: {
        name,
        order: Number(order),
        routeId: params.routeId,
      },
    });
    return NextResponse.json(newStop, { status: 201 });
  } catch (error) {
    console.error("Error creating stop:", error);
    return NextResponse.json({ error: 'Error creating stop' }, { status: 500 });
  }
}
