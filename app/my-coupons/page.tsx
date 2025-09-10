'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Button, Spinner, Card, CardBody, CardHeader, Divider } from '@heroui/react';
import { Coupon } from '@prisma/client';
import Link from 'next/link';

export default function MyCouponsPage() {
  const { status } = useSession();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCoupons = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/coupons/my-coupons');
      if (!response.ok) throw new Error('Failed to fetch your coupons.');
      const data = await response.json();
      setCoupons(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchCoupons();
    }
  }, [status, fetchCoupons]);

  const formatDate = (date: string | Date) => new Date(date).toLocaleDateString('en-US', { dateStyle: 'long' });

  if (isLoading || status === 'loading') return <div className="flex min-h-screen items-center justify-center"><Spinner label="Loading your coupons..." /></div>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Coupons</h1>
        <Link href="/">
          <Button color="primary" variant="bordered">Book a Shuttle</Button>
        </Link>
      </header>

      {coupons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map(coupon => (
            <Card key={coupon.id} className={coupon.isUsed ? 'opacity-50' : ''}>
              <CardHeader>
                <h3 className="text-lg font-bold">{coupon.description}</h3>
              </CardHeader>
              <Divider />
              <CardBody>
                <p className="font-mono text-lg text-center bg-gray-100 p-2 rounded-lg">{coupon.code}</p>
                <div className="mt-4 text-sm text-gray-500">
                    <p>Expires on: {formatDate(coupon.expiresAt)}</p>
                    <p>Status: <span className={coupon.isUsed ? 'font-bold text-red-500' : 'font-bold text-green-600'}>
                        {coupon.isUsed ? 'Used' : 'Active'}
                    </span></p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
            <h2 className="text-xl font-semibold">No Coupons Yet!</h2>
            <p className="text-gray-500 mt-2">Ride the shuttle for 5 consecutive days to earn a reward.</p>
        </div>
      )}
    </div>
  );
}
