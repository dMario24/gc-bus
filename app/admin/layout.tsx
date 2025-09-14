import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ReactNode } from 'react';

// This layout will protect all routes under /admin
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // If the user is not logged in or is not an OPS_ADMIN, redirect them
  if (!session?.user || session.user.role !== 'OPS_ADMIN') {
    redirect('/'); // Or redirect to a specific 'unauthorized' page
  }

  return (
    <div className="flex">
      <aside className="w-64 bg-gray-100 p-4 h-screen">
        <h2 className="text-xl font-bold mb-4">Admin Menu</h2>
        <nav>
          <ul>
            <li className="mb-2">
              <Link href="/admin" className="hover:underline">
                Dashboard
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/admin/routes" className="hover:underline">
                Manage Routes
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/admin/buses" className="hover:underline">
                Manage Buses
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/admin/schedules" className="hover:underline">
                Manage Schedules
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
