import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

interface Params {
  params: { id: string };
}

// GET /api/routes/[id] - Fetches a single route by ID, including its stops
export async function GET(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const route = await prisma.route.findUnique({
      where: { id: params.id },
      include: {
        stops: {
          orderBy: {
            order: 'asc',
          },
        },
      },
    });
    if (!route) {
      return NextResponse.json({ error: 'Route not found' }, { status: 404 });
    }
    return NextResponse.json(route);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching route' }, { status: 500 });
  }
}

// PUT /api/routes/[id] - Updates a route
export async function PUT(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { name, description } = await request.json();
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const updatedRoute = await prisma.route.update({
      where: { id: params.id },
      data: { name, description },
    });
    return NextResponse.json(updatedRoute);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating route' }, { status: 500 });
  }
}

// DELETE /api/routes/[id] - Deletes a route
export async function DELETE(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Before deleting a route, ensure there are no schedules associated with it.
    // Or handle cascading deletes in the schema if that's the desired behavior.
    const schedulesCount = await prisma.schedule.count({
      where: { routeId: params.id },
    });

    if (schedulesCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete route with active schedules. Please delete schedules first.' },
        { status: 409 } // 409 Conflict
      );
    }

    // Also need to delete stops associated with the route
    await prisma.stop.deleteMany({
        where: { routeId: params.id },
    });

    await prisma.route.delete({
      where: { id: params.id },
    });

    return new NextResponse(null, { status: 204 }); // 204 No Content
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting route' }, { status: 500 });
  }
}
