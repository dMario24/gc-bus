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
import { Bus } from '@prisma/client';
import BusModal from '@/components/admin/BusModal';

export default function ManageBusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [busToEdit, setBusToEdit] = useState<Bus | null>(null);

  const fetchBuses = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/buses');
      if (!response.ok) {
        throw new Error('Failed to fetch buses');
      }
      const data = await response.json();
      setBuses(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuses();
  }, [fetchBuses]);

  const handleCreate = () => {
    setBusToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (bus: Bus) => {
    setBusToEdit(bus);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setBusToEdit(null);
  };

  const handleDelete = async (busId: string) => {
    if (!confirm('Are you sure you want to delete this bus?')) {
      return;
    }
    try {
      const response = await fetch(`/api/buses/${busId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete bus');
      }
      fetchBuses();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (isLoading) {
    return <Spinner label="Loading buses..." />;
  }

  if (error) {
    return <p className="text-red-500">Error: {error}</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Buses</h1>
        <Button color="primary" onClick={handleCreate}>
          Create New Bus
        </Button>
      </div>
      <Table aria-label="Buses table">
        <TableHeader>
          <TableColumn>LICENSE PLATE</TableColumn>
          <TableColumn>CAPACITY</TableColumn>
          <TableColumn>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody items={buses} emptyContent="No buses found.">
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>{item.licensePlate}</TableCell>
              <TableCell>{item.capacity}</TableCell>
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

      <BusModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={fetchBuses}
        busToEdit={busToEdit}
      />
    </div>
  );
}
