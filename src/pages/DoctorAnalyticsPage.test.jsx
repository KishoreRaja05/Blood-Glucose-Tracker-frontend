import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DoctorAnalyticsPage from './DoctorAnalyticsPage';

const getAnalyticsMock = vi.fn();
const listPatientsMock = vi.fn();
const logoutMock = vi.fn();

vi.mock('../api/client', () => ({
  doctorApi: {
    getAnalytics: (...args) => getAnalyticsMock(...args),
    listPatients: (...args) => listPatientsMock(...args),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Dr. Meera Iyer', email: 'doctor@sweety.app', role: 'doctor' },
    logout: (...args) => logoutMock(...args),
  }),
}));

const analyticsPayload = {
  stats: { count: 3, highest: 160, lowest: 85, average: 122.5 },
  slotAverages: [
    { slot: 'Morning (fasting)', count: 1, average: 85, highest: 85, lowest: 85 },
    { slot: 'After breakfast', count: 1, average: 140, highest: 140, lowest: 140 },
    { slot: 'After lunch', count: 1, average: 160, highest: 160, lowest: 160 },
    { slot: 'After dinner', count: 0, average: null, highest: null, lowest: null },
  ],
  bandDistribution: { low: 1, normal: 1, elevated: 1, high: 0, total: 3 },
  byPatient: [
    {
      id: 1,
      name: 'Asha Rao',
      email: 'asha@example.com',
      stats: { count: 2, average: 115, highest: 140, lowest: 90 },
    },
    {
      id: 2,
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      stats: { count: 1, average: 160, highest: 160, lowest: 160 },
    },
  ],
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/doctor/analytics']}>
      <DoctorAnalyticsPage />
    </MemoryRouter>
  );
}

describe('DoctorAnalyticsPage', () => {
  beforeEach(() => {
    getAnalyticsMock.mockReset();
    listPatientsMock.mockReset();
    logoutMock.mockReset();
    listPatientsMock.mockResolvedValue({
      patients: [
        { id: 1, name: 'Asha Rao', email: 'asha@example.com' },
        { id: 2, name: 'Ravi Kumar', email: 'ravi@example.com' },
      ],
    });
    getAnalyticsMock.mockResolvedValue(analyticsPayload);
  });

  it('renders read-only analytics for all assigned patients', async () => {
    renderPage();

    expect(await screen.findByText('122.5 mg/dl')).toBeInTheDocument();
    expect(screen.getByText('33%')).toBeInTheDocument();
    expect(screen.getAllByText('After lunch').length).toBeGreaterThan(0);
    expect(screen.getByText('ravi@example.com')).toBeInTheDocument();
    expect(getAnalyticsMock).toHaveBeenCalledWith({});
    expect(
      screen.queryAllByRole('button', { name: /add reading|edit|delete/i })
    ).toHaveLength(0);
  });

  it('applies filters to analytics and resets them', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('122.5 mg/dl');

    await user.selectOptions(screen.getByLabelText('Patient'), '2');
    await user.type(screen.getByLabelText('From Date'), '2026-12-01');
    await user.type(screen.getByLabelText('To Date'), '2026-12-18');
    await user.selectOptions(screen.getByLabelText('Time Slot'), 'After lunch');
    await user.type(screen.getByLabelText('Min Value'), '100');
    await user.type(screen.getByLabelText('Max Value'), '200');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(getAnalyticsMock).toHaveBeenLastCalledWith({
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
      expect(getAnalyticsMock).toHaveBeenLastCalledWith({});
    });
    expect(screen.getByLabelText('Patient')).toHaveValue('');
  });

  it('blocks an inverted value range before calling the API', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('122.5 mg/dl');
    const callsBefore = getAnalyticsMock.mock.calls.length;

    await user.type(screen.getByLabelText('Min Value'), '200');
    await user.type(screen.getByLabelText('Max Value'), '100');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Minimum value cannot be greater than maximum value.'
    );
    expect(getAnalyticsMock).toHaveBeenCalledTimes(callsBefore);
  });
});
