import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET /api/routes - Fetches all routes
export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const routes = await prisma.route.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(routes);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching routes' }, { status: 500 });
  }
}

// POST /api/routes - Creates a new route
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'OPS_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { name, description } = await request.json();
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const newRoute = await prisma.route.create({
      data: {
        name,
        description,
      },
    });
    return NextResponse.json(newRoute, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error creating route' }, { status: 500 });
  }
}
