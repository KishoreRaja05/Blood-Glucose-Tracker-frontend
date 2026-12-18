import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DoctorReadingsPage from './DoctorReadingsPage';

const listReadingsMock = vi.fn();
const listPatientsMock = vi.fn();
const logoutMock = vi.fn();

vi.mock('../api/client', () => ({
  doctorApi: {
    listReadings: (...args) => listReadingsMock(...args),
    listPatients: (...args) => listPatientsMock(...args),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Dr. Meera Iyer', email: 'doctor@sweety.app', role: 'doctor' },
    logout: (...args) => logoutMock(...args),
  }),
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/doctor/readings']}>
      <DoctorReadingsPage />
    </MemoryRouter>
  );
}

describe('DoctorReadingsPage', () => {
  beforeEach(() => {
    listReadingsMock.mockReset();
    listPatientsMock.mockReset();
    logoutMock.mockReset();
    listPatientsMock.mockResolvedValue({
      patients: [
        { id: 1, name: 'Asha Rao', email: 'asha@example.com' },
        { id: 2, name: 'Ravi Kumar', email: 'ravi@example.com' },
      ],
    });
    listReadingsMock.mockImplementation(async ({ page, limit }) => ({
      readings:
        page === 1
          ? [
              {
                id: 1,
                userId: 1,
                patientName: 'Asha Rao',
                date: '2026-12-18',
                slot: 'After dinner',
                value: 175,
              },
              {
                id: 2,
                userId: 2,
                patientName: 'Ravi Kumar',
                date: '2026-12-17',
                slot: 'Morning (fasting)',
                value: 88,
              },
            ]
          : [],
      pagination: {
        page,
        limit,
        total: 12,
        totalPages: Math.ceil(12 / limit),
      },
    }));
  });

  it('shows read-only readings across assigned patients with pagination', async () => {
    renderPage();

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(listReadingsMock).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(screen.getByText('175')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();
    expect(screen.getAllByText('Ravi Kumar').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
    expect(
      screen.queryAllByRole('button', { name: /add reading|edit|delete/i })
    ).toHaveLength(0);
  });

  it('applies patient and reading filters then resets them', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');

    await user.selectOptions(screen.getByLabelText('Patient'), '2');
    await user.type(screen.getByLabelText('From Date'), '2026-12-01');
    await user.type(screen.getByLabelText('To Date'), '2026-12-18');
    await user.selectOptions(screen.getByLabelText('Time Slot'), 'After lunch');
    await user.type(screen.getByLabelText('Min Value'), '100');
    await user.type(screen.getByLabelText('Max Value'), '200');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(listReadingsMock).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        patientId: 2,
        from: '2026-12-01',
        to: '2026-12-18',
        slot: 'After lunch',
        minValue: 100,
        maxValue: 200,
      });
    });

    await user.click(screen.getByRole('button', { name: /reset/i }));
    await waitFor(() => {
      expect(listReadingsMock).toHaveBeenLastCalledWith({ page: 1, limit: 10 });
    });
    expect(screen.getByLabelText('Patient')).toHaveValue('');
  });

  it('blocks an invalid date range before calling the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');
    const callsBefore = listReadingsMock.mock.calls.length;

    await user.type(screen.getByLabelText('From Date'), '2026-12-20');
    await user.type(screen.getByLabelText('To Date'), '2026-12-17');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'From date cannot be after To date.'
    );
    expect(listReadingsMock).toHaveBeenCalledTimes(callsBefore);
  });
});
