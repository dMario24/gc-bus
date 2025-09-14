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
import { Bus } from '@prisma/client';

interface BusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  busToEdit: Bus | null;
}

export default function BusModal({
  isOpen,
  onClose,
  onSave,
  busToEdit,
}: BusModalProps) {
  const [licensePlate, setLicensePlate] = useState('');
  const [capacity, setCapacity] = useState('45');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && busToEdit) {
      setLicensePlate(busToEdit.licensePlate);
      setCapacity(String(busToEdit.capacity));
    } else {
      setLicensePlate('');
      setCapacity('45');
    }
    setError('');
  }, [isOpen, busToEdit]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    const apiUrl = busToEdit ? `/api/buses/${busToEdit.id}` : '/api/buses';
    const method = busToEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(apiUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licensePlate, capacity: Number(capacity) }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save bus');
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
        <ModalHeader>{busToEdit ? 'Edit Bus' : 'Create New Bus'}</ModalHeader>
        <ModalBody>
          <Input
            label="License Plate"
            value={licensePlate}
            onChange={(e) => setLicensePlate(e.target.value)}
            placeholder="e.g., 12AB 3456"
            isRequired
          />
          <Input
            type="number"
            label="Capacity"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="Number of seats"
            isRequired
            min="1"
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
            disabled={isSubmitting || !licensePlate}
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
