import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ReactNode } from 'react';

// This layout will protect all routes under /company-admin
export default async function CompanyAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // If the user is not logged in or is not a COMPANY_ADMIN, redirect them
  if (!session?.user || session.user.role !== 'COMPANY_ADMIN') {
    redirect('/'); // Or redirect to a specific 'unauthorized' page
  }

  return (
    <div className="flex">
      <aside className="w-64 bg-gray-100 p-4 h-screen">
        <h2 className="text-xl font-bold mb-4">Company Menu</h2>
        <nav>
          <ul>
            <li className="mb-2">
              <Link href="/company-admin" className="hover:underline">
                Dashboard
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/company-admin/employees" className="hover:underline">
                Manage Employees
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
