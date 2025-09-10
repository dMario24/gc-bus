'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Button, Spinner, Card, CardBody, CardHeader, Divider } from '@heroui/react';
import { Booking, Schedule, Route, Bus } from '@prisma/client';
import { QRCodeCanvas } from 'qrcode.react';
import Link from 'next/link';

type BookingWithDetails = Booking & {
  schedule: Schedule & {
    route: Route;
    bus: Bus;
  };
};

export default function MyBookingsPage() {
  const { status } = useSession();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/bookings/my-bookings');
      if (!response.ok) throw new Error('Failed to fetch your bookings.');
      const data = await response.json();
      setBookings(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchBookings();
    }
  }, [status, fetchBookings]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to cancel booking.');
      }
      alert('Booking cancelled successfully.');
      fetchBookings(); // Refresh the list
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const now = new Date();
  const upcomingBookings = bookings.filter(b => new Date(b.schedule.departureTime) > now && b.status === 'CONFIRMED');
  const pastBookings = bookings.filter(b => new Date(b.schedule.departureTime) <= now || b.status !== 'CONFIRMED');

  const formatDateTime = (date: string | Date) => new Date(date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  if (isLoading) return <div className="flex min-h-screen items-center justify-center"><Spinner label="Loading your bookings..." /></div>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <Link href="/">
          <Button color="primary" variant="bordered">Book a Shuttle</Button>
        </Link>
      </header>

      <section>
        <h2 className="text-xl font-semibold mb-4">Upcoming</h2>
        {upcomingBookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingBookings.map(booking => (
              <Card key={booking.id}>
                <CardHeader>
                  <h3 className="text-lg font-bold">{booking.schedule.route.name}</h3>
                </CardHeader>
                <CardBody className="flex flex-row gap-4 items-center">
                  <div className="flex-grow">
                    <p><strong>Date:</strong> {formatDateTime(booking.schedule.departureTime)}</p>
                    <p><strong>Bus:</strong> {booking.schedule.bus.licensePlate}</p>
                    <p><strong>Status:</strong> <span className="font-semibold text-green-600">{booking.status}</span></p>
                    <Button className="mt-4" size="sm" color="danger" onClick={() => handleCancel(booking.id)}>
                      Cancel Booking
                    </Button>
                  </div>
                  <div className="p-2 bg-white rounded-lg">
                    <QRCodeCanvas value={booking.qrCode} size={128} />
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <p>You have no upcoming bookings.</p>
        )}
      </section>

      <Divider className="my-8" />

      <section>
        <h2 className="text-xl font-semibold mb-4">Past Bookings</h2>
        {pastBookings.length > 0 ? (
            <div className="space-y-2">
                {pastBookings.map(booking => (
                    <Card key={booking.id}>
                        <CardBody className="flex flex-row justify-between items-center">
                            <div>
                                <p className="font-bold">{booking.schedule.route.name}</p>
                                <p className="text-sm text-gray-500">{formatDateTime(booking.schedule.departureTime)}</p>
                            </div>
                            <p className="text-sm font-semibold">{booking.status}</p>
                        </CardBody>
                    </Card>
                ))}
            </div>
        ) : (
            <p>You have no past bookings.</p>
        )}
      </section>
    </div>
  );
}
