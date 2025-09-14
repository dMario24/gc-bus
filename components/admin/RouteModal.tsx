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
import { Route } from '@prisma/client';

interface RouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  routeToEdit: Route | null;
}

export default function RouteModal({
  isOpen,
  onClose,
  onSave,
  routeToEdit,
}: RouteModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // When the modal opens, populate the form if we are editing
    if (isOpen && routeToEdit) {
      setName(routeToEdit.name);
      setDescription(routeToEdit.description || '');
    } else {
      // Reset form when opening for creation or when closing
      setName('');
      setDescription('');
    }
    setError('');
  }, [isOpen, routeToEdit]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    const apiUrl = routeToEdit
      ? `/api/routes/${routeToEdit.id}`
      : '/api/routes';
    const method = routeToEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(apiUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save route');
      }

      onSave(); // Refresh the parent component's list
      onClose(); // Close the modal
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
        <ModalHeader>{routeToEdit ? 'Edit Route' : 'Create New Route'}</ModalHeader>
        <ModalBody>
          <Input
            label="Route Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Pangyo Shuttle A"
            isRequired
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details about the route"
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
