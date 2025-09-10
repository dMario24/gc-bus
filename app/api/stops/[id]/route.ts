import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { id: string };
}

// PUT /api/stops/[id] - Updates a stop
export async function PUT(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { name, order } = await request.json();
    if (!name || order === undefined) {
      return NextResponse.json({ error: 'Name and order are required' }, { status: 400 });
    }

    const updatedStop = await prisma.stop.update({
      where: { id: params.id },
      data: {
        name,
        order: Number(order),
      },
    });
    return NextResponse.json(updatedStop);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating stop' }, { status: 500 });
  }
}

// DELETE /api/stops/[id] - Deletes a stop
export async function DELETE(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    await prisma.stop.delete({
      where: { id: params.id },
    });
    return new NextResponse(null, { status: 204 }); // 204 No Content
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting stop' }, { status: 500 });
  }
}
