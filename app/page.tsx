'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import {
  Card,
  CardHeader,
  CardBody,
  Button,
  Spinner,
  Select,
  SelectItem,
} from '@heroui/react';
import { Schedule, Route, Bus } from '@prisma/client';
import AuthButtons from '@/components/AuthButtons';
import Link from 'next/link';

type ScheduleWithDetails = Schedule & {
  route: Route;
  bus: Bus;
  remainingSeats: number;
};

export default function HomePage() {
  const { status } = useSession();
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState<string>(String(new Date().getDay()));
  const [bookingState, setBookingState] = useState<{ [key: string]: boolean }>({});

  const fetchSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/public/schedules');
      if (!response.ok) throw new Error('Failed to fetch schedules');
      const data = await response.json();
      setSchedules(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSchedules();
    }
  }, [status, fetchSchedules]);

  const handleBook = async (scheduleId: string) => {
    setBookingState(prev => ({ ...prev, [scheduleId]: true }));
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduleId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to book shuttle.');
      }
      alert('Booking successful!');
      fetchSchedules(); // Refresh the list to show updated seat count
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setBookingState(prev => ({ ...prev, [scheduleId]: false }));
    }
  };

  const filteredSchedules = useMemo(() => {
    return schedules.filter(s => String(s.dayOfWeek) === selectedDay);
  }, [schedules, selectedDay]);

  const formatTime = (date: string | Date) => new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const days = [
    { value: '1', label: 'Monday' }, { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' }, { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' }, { value: '6', label: 'Saturday' },
    { value: '0', label: 'Sunday' },
  ];

  if (status === 'loading' || (status === 'authenticated' && isLoading)) {
    return <div className="flex min-h-screen items-center justify-center"><Spinner label="Loading..." /></div>;
  }

  if (status === 'unauthenticated') {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
            <h1 className="text-3xl font-bold mb-4">Welcome to the Shuttle Bus Service</h1>
            <p className="mb-8">Please sign in to view schedules and book your ride.</p>
            <AuthButtons />
        </main>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Available Shuttles</h1>
        <div className="flex items-center gap-4">
          <Link href="/my-bookings">
            <Button color="primary" variant="bordered">My Bookings</Button>
          </Link>
          <Link href="/my-coupons">
            <Button color="primary" variant="bordered">My Coupons</Button>
          </Link>
          <AuthButtons />
        </div>
      </header>

      <div className="mb-4 max-w-xs">
        <Select label="Select a day" items={days} selectedKeys={[selectedDay]} onChange={(e) => setSelectedDay(e.target.value)}>
          {(day) => <SelectItem key={day.value}>{day.label}</SelectItem>}
        </Select>
      </div>

      {error && <p className="text-red-500">Error: {error}</p>}

      {filteredSchedules.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredSchedules.map(schedule => (
            <Card key={schedule.id}>
              <CardHeader className="flex flex-col items-start">
                <p className="text-xs uppercase font-bold">{schedule.route.name}</p>
                <h4 className="font-bold text-large">{formatTime(schedule.departureTime)}</h4>
              </CardHeader>
              <CardBody>
                <p className="text-sm">Bus: {schedule.bus.licensePlate}</p>
                <p className={`text-sm font-bold ${schedule.remainingSeats > 5 ? 'text-green-600' : 'text-orange-600'}`}>
                  {schedule.remainingSeats} seats available
                </p>
                <Button
                  className="mt-4 w-full"
                  color="primary"
                  disabled={schedule.remainingSeats <= 0 || bookingState[schedule.id]}
                  onClick={() => handleBook(schedule.id)}
                  isLoading={bookingState[schedule.id]}
                >
                  {bookingState[schedule.id] ? 'Booking...' : (schedule.remainingSeats > 0 ? 'Book Now' : 'Full')}
                </Button>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <p>No schedules available for the selected day.</p>
      )}
    </div>
  );
}
