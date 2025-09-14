'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardBody, Spinner } from '@heroui/react';

interface CompanyStats {
  totalEmployees: number;
  totalBookings: number;
  recentBookings: number;
  mostPopularRouteName: string;
}

export default function CompanyAdminDashboard() {
  const { status } = useSession();
  const [stats, setStats] = useState<CompanyStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'authenticated') {
      const fetchStats = async () => {
        setIsLoading(true);
        try {
          const response = await fetch('/api/company-admin/stats');
          if (!response.ok) throw new Error('Failed to fetch statistics.');
          const data = await response.json();
          setStats(data);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchStats();
    }
  }, [status]);

  if (isLoading || status === 'loading') {
    return <div className="flex items-center justify-center"><Spinner label="Loading dashboard..." /></div>;
  }

  if (error) {
    return <p className="text-red-500">Error: {error}</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Company Dashboard</h1>
      {stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardBody className="text-center">
              <h2 className="text-sm font-bold text-gray-500">Total Employees</h2>
              <p className="text-3xl font-bold">{stats.totalEmployees}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <h2 className="text-sm font-bold text-gray-500">Total Bookings</h2>
              <p className="text-3xl font-bold">{stats.totalBookings}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <h2 className="text-sm font-bold text-gray-500">Bookings (Last 7 Days)</h2>
              <p className="text-3xl font-bold">{stats.recentBookings}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <h2 className="text-sm font-bold text-gray-500">Most Popular Route</h2>
              <p className="text-xl font-bold truncate">{stats.mostPopularRouteName}</p>
            </CardBody>
          </Card>
        </div>
      ) : (
        <p>No statistics to display yet.</p>
      )}
    </div>
  );
}
