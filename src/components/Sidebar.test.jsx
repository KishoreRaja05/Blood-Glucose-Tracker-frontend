import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Sidebar from './Sidebar';

function renderSidebar(user) {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Sidebar user={user} onAddReading={vi.fn()} onLogout={vi.fn()} />
    </MemoryRouter>
  );
}

describe('Sidebar role-based navigation', () => {
  const patient = { name: 'Asha Rao', email: 'asha@example.com', role: 'patient' };
  const doctor = { name: 'Dr. Meera Iyer', email: 'doctor@sweety.app', role: 'doctor' };

  it('shows read-only patient tracking links and hides add-reading for doctors', () => {
    renderSidebar(doctor);

    expect(screen.getByRole('button', { name: 'Patients' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All Readings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analytics' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '+ Add Reading' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Dashboard' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Profile' })).toBeNull();
  });

  it('hides Patients and shows All Readings and add-reading for patients', () => {
    renderSidebar(patient);

    expect(screen.queryByRole('button', { name: 'Patients' })).toBeNull();
    expect(screen.getByRole('button', { name: 'All Readings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Add Reading' })).toBeInTheDocument();
  });
});
