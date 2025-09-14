'use client';

import { useState, useEffect } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
} from '@heroui/react';
import { Stop } from '@prisma/client';

interface StopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  stopToEdit: Stop | null;
  routeId: string;
}

export default function StopModal({
  isOpen,
  onClose,
  onSave,
  stopToEdit,
  routeId,
}: StopModalProps) {
  const [name, setName] = useState('');
  const [order, setOrder] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && stopToEdit) {
      setName(stopToEdit.name);
      setOrder(String(stopToEdit.order));
    } else {
      setName('');
      setOrder('0');
    }
    setError('');
  }, [isOpen, stopToEdit]);

  const handleSubmit = async () => {
    if (!name.trim() || !order.trim()) {
        setError('Name and order are required.');
        return;
    }

    setIsSubmitting(true);
    setError('');

    const apiUrl = stopToEdit
      ? `/api/stops/${stopToEdit.id}`
      : `/api/routes/${routeId}/stops`;
    const method = stopToEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(apiUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, order: Number(order) }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save stop');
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

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader>{stopToEdit ? 'Edit Stop' : 'Add New Stop'}</ModalHeader>
        <ModalBody>
          <Input
            label="Stop Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Pangyo Station Exit 3"
            isRequired
          />
          <Input
            type="number"
            label="Order"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="The sequence of the stop on the route"
            isRequired
            min="0"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </ModalBody>
        <ModalFooter>
          <Button color="danger" variant="light" onClick={onClose}>
            Close
          </Button>
          <Button
            color="primary"
            onClick={handleSubmit}
            disabled={isSubmitting || !name}
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
