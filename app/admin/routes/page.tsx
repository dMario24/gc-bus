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
  Tooltip,
} from '@heroui/react';
import { Route } from '@prisma/client';
import RouteModal from '@/components/admin/RouteModal';
import { PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function ManageRoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeToEdit, setRouteToEdit] = useState<Route | null>(null);

  const fetchRoutes = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/routes');
      if (!response.ok) {
        throw new Error('Failed to fetch routes');
      }
      const data = await response.json();
      setRoutes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const handleCreate = () => {
    setRouteToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (route: Route) => {
    setRouteToEdit(route);
    setIsModalOpen(true);
  };

  const handleDelete = async (routeId: string) => {
    if (!confirm('Are you sure you want to delete this route? This will also delete all associated stops.')) {
      return;
    }
    try {
      const response = await fetch(`/api/routes/${routeId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete route');
      }
      fetchRoutes();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setRouteToEdit(null);
  };

  const handleModalSave = () => {
    fetchRoutes();
  };

  if (isLoading) {
    return <Spinner label="Loading routes..." />;
  }

  if (error) {
    return <p className="text-red-500">Error: {error}</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Routes</h1>
        <Button color="primary" onClick={handleCreate}>
          Create New Route
        </Button>
      </div>
      <Table aria-label="Routes table">
        <TableHeader>
          <TableColumn>NAME</TableColumn>
          <TableColumn>DESCRIPTION</TableColumn>
          <TableColumn>ACTIONS</TableColumn>
        </TableHeader>
        <TableBody items={routes} emptyContent="No routes found.">
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.description}</TableCell>
              <TableCell>
                <div className="relative flex items-center gap-2">
                  <Tooltip content="Manage Stops">
                    <Link href={`/admin/routes/${item.id}`}>
                      <Button isIconOnly size="sm" variant="light">
                        <EyeIcon className="h-5 w-5" />
                      </Button>
                    </Link>
                  </Tooltip>
                  <Tooltip content="Edit Route">
                    <Button isIconOnly size="sm" variant="light" onClick={() => handleEdit(item)}>
                      <PencilIcon className="h-5 w-5" />
                    </Button>
                  </Tooltip>
                  <Tooltip content="Delete Route">
                    <Button isIconOnly size="sm" variant="light" color="danger" onClick={() => handleDelete(item.id)}>
                      <TrashIcon className="h-5 w-5" />
                    </Button>
                  </Tooltip>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <RouteModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        routeToEdit={routeToEdit}
      />
    </div>
  );
}
