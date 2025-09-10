'use client';

import { useState, useEffect } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  SelectItem,
  Input,
} from '@heroui/react';
import { Schedule, Route, Bus } from '@prisma/client';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  scheduleToEdit: (Schedule & { route: Route; bus: Bus }) | null;
}

export default function ScheduleModal({
  isOpen,
  onClose,
  onSave,
  scheduleToEdit,
}: ScheduleModalProps) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);

  const [routeId, setRouteId] = useState<string>('');
  const [busId, setBusId] = useState<string>('');
  const [dayOfWeek, setDayOfWeek] = useState<string>('1'); // Monday
  const [departureTime, setDepartureTime] = useState(''); // HH:mm format

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch routes and buses when the modal is opened
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [routesRes, busesRes] = await Promise.all([
          fetch('/api/routes'),
          fetch('/api/buses'),
        ]);
        if (!routesRes.ok || !busesRes.ok) {
          throw new Error('Failed to fetch routes or buses');
        }
        const routesData = await routesRes.json();
        const busesData = await busesRes.json();
        setRoutes(routesData);
        setBuses(busesData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (isOpen) {
      fetchData();
      if (scheduleToEdit) {
        setRouteId(scheduleToEdit.routeId);
        setBusId(scheduleToEdit.busId);
        setDayOfWeek(String(scheduleToEdit.dayOfWeek));
        setDepartureTime(new Date(scheduleToEdit.departureTime).toTimeString().substring(0, 5));
      } else {
        // Reset form
        setRouteId('');
        setBusId('');
        setDayOfWeek('1');
        setDepartureTime('');
      }
      setError('');
    }
  }, [isOpen, scheduleToEdit]);

  const handleSubmit = async () => {
    if (!routeId || !busId || !departureTime) {
      setError('Please fill all fields.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const departureDateTime = new Date();
    const [hours, minutes] = departureTime.split(':').map(Number);
    departureDateTime.setHours(hours, minutes, 0, 0);

    const apiUrl = scheduleToEdit
      ? `/api/schedules/${scheduleToEdit.id}`
      : '/api/schedules';
    const method = scheduleToEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(apiUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routeId,
          busId,
          dayOfWeek: Number(dayOfWeek),
          departureTime: departureDateTime.toISOString(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save schedule');
      }

      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const days = [
    { value: '1', label: 'Monday' }, { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' }, { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' }, { value: '6', label: 'Saturday' },
    { value: '0', label: 'Sunday' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader>{scheduleToEdit ? 'Edit Schedule' : 'Create New Schedule'}</ModalHeader>
        <ModalBody>
          {isLoading ? (
            <Spinner />
          ) : (
            <>
              <Select label="Route" items={routes} selectedKeys={[routeId]} onChange={(e) => setRouteId(e.target.value)} isRequired>
                {(route) => <SelectItem key={route.id}>{route.name}</SelectItem>}
              </Select>
              <Select label="Bus" items={buses} selectedKeys={[busId]} onChange={(e) => setBusId(e.target.value)} isRequired>
                {(bus) => <SelectItem key={bus.id}>{bus.licensePlate} (Cap: {bus.capacity})</SelectItem>}
              </Select>
              <Select label="Day of Week" items={days} selectedKeys={[dayOfWeek]} onChange={(e) => setDayOfWeek(e.target.value)} isRequired>
                {(day) => <SelectItem key={day.value}>{day.label}</SelectItem>}
              </Select>
              <Input type="time" label="Departure Time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} isRequired/>
            </>
          )}
          {error && <p className="text-sm text-red-500">{error}</p>}
        </ModalBody>
        <ModalFooter>
          <Button color="danger" variant="light" onClick={onClose}>
            Close
          </Button>
          <Button color="primary" onClick={handleSubmit} disabled={isSubmitting || isLoading}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
