'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Spinner,
  Breadcrumbs,
  BreadcrumbItem,
} from '@heroui/react';
import { Route, Stop } from '@prisma/client';
import StopModal from '@/components/admin/StopModal';

type RouteWithStops = Route & { stops: Stop[] };

export default function ManageStopsPage() {
  const [route, setRoute] = useState<RouteWithStops | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stopToEdit, setStopToEdit] = useState<Stop | null>(null);

  const params = useParams();
  const { id: routeId } = params;

  const fetchRouteWithStops = useCallback(async () => {
    if (!routeId || typeof routeId !== 'string') return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/routes/${routeId}`);
      if (!response.ok) {
        if (response.status === 404) {
            setError('Route not found.');
        } else {
            throw new Error('Failed to fetch route details');
        }
      } else {
        const data: RouteWithStops = await response.json();
        setRoute(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [routeId]);

  useEffect(() => {
    fetchRouteWithStops();
  }, [fetchRouteWithStops]);

  const handleAddStop = () => {
    setStopToEdit(null);
    setIsModalOpen(true);
  };

  const handleEditStop = (stop: Stop) => {
    setStopToEdit(stop);
    setIsModalOpen(true);
  };

  const handleDeleteStop = async (stopId: string) => {
    if (!confirm('Are you sure you want to delete this stop?')) return;

    try {
      const res = await fetch(`/api/stops/${stopId}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete stop');
      }
      fetchRouteWithStops();
    } catch (err: any) {
        setError(err.message);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setStopToEdit(null);
  };

  const handleModalSave = () => {
    fetchRouteWithStops();
  };

  if (isLoading) {
    return <Spinner label="Loading route details..." />;
  }

  if (error) {
    return <p className="text-red-500">Error: {error}</p>;
  }

  if (!route) {
    return <p>Route not found.</p>;
  }

  return (
    <div>
      <Breadcrumbs className="mb-4">
        <BreadcrumbItem href="/admin/routes">Routes</BreadcrumbItem>
        <BreadcrumbItem>{route.name}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Stops for {route.name}</h1>
        <Button color="primary" onClick={handleAddStop}>
          Add New Stop
        </Button>
      </div>

      <p className="mb-4">{route.description}</p>

      <Table aria-label="Stops table">
        <TableHeader>
          <TableColumn>ORDER</TableColumn>
          <TableColumn>NAME</TableColumn>
          <TableColumn>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody items={route.stops} emptyContent="No stops found for this route.">
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>{item.order}</TableCell>
              <TableCell>{item.name}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" color="secondary" onClick={() => handleEditStop(item)}>
                    Edit
                  </Button>
                  <Button size="sm" color="danger" onClick={() => handleDeleteStop(item.id)}>
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <StopModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        stopToEdit={stopToEdit}
        routeId={route.id}
      />
    </div>
  );
}
