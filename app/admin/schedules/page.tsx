'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Spinner,
} from '@heroui/react';
import { Schedule, Route, Bus } from '@prisma/client';
import ScheduleModal from '@/components/admin/ScheduleModal';

type ScheduleWithRelations = Schedule & { route: Route; bus: Bus };

export default function ManageSchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<ScheduleWithRelations | null>(null);

  const fetchSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/schedules');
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
    fetchSchedules();
  }, [fetchSchedules]);

  const handleCreate = () => {
    setScheduleToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (schedule: ScheduleWithRelations) => {
    setScheduleToEdit(schedule);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setScheduleToEdit(null);
  };

  const handleDelete = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;
    try {
      const response = await fetch(`/api/schedules/${scheduleId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete schedule');
      }
      fetchSchedules();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const formatDayOfWeek = (day: number) => {
    return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day] || 'Invalid Day';
  };

  const formatTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  if (isLoading) return <Spinner label="Loading schedules..." />;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Schedules</h1>
        <Button color="primary" onClick={handleCreate}>
          Create New Schedule
        </Button>
      </div>
      <Table aria-label="Schedules table">
        <TableHeader>
          <TableColumn>ROUTE</TableColumn>
          <TableColumn>BUS (PLATE)</TableColumn>
          <TableColumn>DAY OF WEEK</TableColumn>
          <TableColumn>DEPARTURE TIME</TableColumn>
          <TableColumn>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody items={schedules} emptyContent="No schedules found.">
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>{item.route.name}</TableCell>
              <TableCell>{item.bus.licensePlate}</TableCell>
              <TableCell>{formatDayOfWeek(item.dayOfWeek)}</TableCell>
              <TableCell>{formatTime(item.departureTime)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" color="secondary" onClick={() => handleEdit(item)}>
                    Edit
                  </Button>
                  <Button size="sm" color="danger" onClick={() => handleDelete(item.id)}>
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <ScheduleModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={fetchSchedules}
        scheduleToEdit={scheduleToEdit}
      />
    </div>
  );
}
