import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import RouteModal from './RouteModal';

// Mock the fetch API
global.fetch = jest.fn();

describe('RouteModal', () => {
  const mockOnClose = jest.fn();
  const mockOnSave = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly in create mode and validates input', () => {
    render(
      <RouteModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        routeToEdit={null}
      />
    );

    expect(screen.getByText('Create New Route')).toBeInTheDocument();

    const saveButton = screen.getByRole('button', { name: /save/i });
    expect(saveButton).toBeDisabled();

    const nameInput = screen.getByLabelText(/route name/i);
    fireEvent.change(nameInput, { target: { value: 'New Test Route' } });

    expect(saveButton).not.toBeDisabled();
  });

  it('renders correctly in edit mode with pre-filled data', () => {
    const mockRoute = {
      id: '1',
      name: 'Existing Route',
      description: 'An existing description',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    render(
      <RouteModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        routeToEdit={mockRoute}
      />
    );

    expect(screen.getByText('Edit Route')).toBeInTheDocument();
    expect(screen.getByLabelText(/route name/i)).toHaveValue(mockRoute.name);
    expect(screen.getByLabelText(/description/i)).toHaveValue(mockRoute.description);
    expect(screen.getByRole('button', { name: /save/i })).not.toBeDisabled();
  });

  it('calls fetch with POST method when creating a new route', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: () => Promise.resolve({}) });

    render(
      <RouteModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        routeToEdit={null}
      />
    );

    fireEvent.change(screen.getByLabelText(/route name/i), { target: { value: 'New Route' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'New Route', description: '' }),
      });
      expect(mockOnSave).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('calls fetch with PUT method when editing an existing route', async () => {
    const mockRoute = { id: '1', name: 'Old Name', description: 'Old Desc', createdAt: new Date(), updatedAt: new Date() };
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: () => Promise.resolve({}) });

    render(
      <RouteModal
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
        routeToEdit={mockRoute}
      />
    );

    const nameInput = screen.getByLabelText(/route name/i);
    fireEvent.change(nameInput, { target: { value: 'Updated Name' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(`/api/routes/${mockRoute.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Updated Name', description: 'Old Desc' }),
      });
      expect(mockOnSave).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});
