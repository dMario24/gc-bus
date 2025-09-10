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
import { User } from '@prisma/client';
import EmployeeModal from '@/components/company-admin/EmployeeModal';

type EmployeeData = Pick<User, 'id' | 'name' | 'email' | 'phone' | 'createdAt'>;

export default function ManageEmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/company-admin/employees');
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      setEmployees(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleModalSave = () => {
    fetchEmployees();
  };

  if (isLoading) return <Spinner label="Loading employees..." />;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Employees</h1>
        <Button color="primary" onClick={() => setIsModalOpen(true)}>
          Register New Employee
        </Button>
      </div>
      <Table aria-label="Employees table">
        <TableHeader>
          <TableColumn>NAME</TableColumn>
          <TableColumn>EMAIL</TableColumn>
          <TableColumn>PHONE</TableColumn>
          <TableColumn>REGISTERED ON</TableColumn>
        </TableHeader>
        <TableBody items={employees} emptyContent="No employees found.">
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.email}</TableCell>
              <TableCell>{item.phone || 'N/A'}</TableCell>
              <TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleModalSave}
      />
    </div>
  );
}
