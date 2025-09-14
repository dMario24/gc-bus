import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

// GET /api/company-admin/employees - Fetches employees for the admin's company
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'COMPANY_ADMIN' || !session.user.companyId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const employees = await prisma.user.findMany({
      where: {
        companyId: session.user.companyId,
        role: 'EMPLOYEE',
      },
      orderBy: { createdAt: 'desc' },
      select: { // Do not send password hashes to the client
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      }
    });
    return NextResponse.json(employees);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching employees' }, { status: 500 });
  }
}

// POST /api/company-admin/employees - Creates a new employee for the admin's company
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'COMPANY_ADMIN' || !session.user.companyId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { name, email, password, phone } = await request.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newEmployee = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: 'EMPLOYEE',
        companyId: session.user.companyId,
      },
    });

    // Return a sanitized version of the new employee
    const { password: _, ...employeeData } = newEmployee;
    return NextResponse.json(employeeData, { status: 201 });

  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'An employee with this email or phone already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Error creating employee' }, { status: 500 });
  }
}
