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

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function EmployeeModal({
  isOpen,
  onClose,
  onSave,
}: EmployeeModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setError('');
  };

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!name || !email || !password) {
        setError('Name, email, and password are required.');
        return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/company-admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to register employee');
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
        <ModalHeader>Register New Employee</ModalHeader>
        <ModalBody>
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} isRequired/>
          <Input type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} isRequired/>
          <Input label="Phone (Optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input type="password" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} isRequired/>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </ModalBody>
        <ModalFooter>
          <Button color="danger" variant="light" onClick={onClose}>
            Close
          </Button>
          <Button color="primary" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register'}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
