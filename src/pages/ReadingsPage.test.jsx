import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReadingsPage from './ReadingsPage';

const listMock = vi.fn();
const logoutMock = vi.fn();

vi.mock('../api/client', () => ({
  readingsApi: { list: (...args) => listMock(...args) },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Asha Rao', email: 'asha@example.com', role: 'patient' },
    logout: (...args) => logoutMock(...args),
  }),
}));

function makeReading(id, date, slot, value) {
  return { id, userId: 1, date, slot, value };
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/readings']}>
      <ReadingsPage />
    </MemoryRouter>
  );
}

describe('ReadingsPage pagination', () => {
  beforeEach(() => {
    listMock.mockReset();
    logoutMock.mockReset();
    listMock.mockImplementation(async ({ page, limit }) => ({
      readings:
        page === 1
          ? [
              makeReading(1, '2026-12-18', 'After dinner', 128),
              makeReading(2, '2026-12-17', 'Morning (fasting)', 96),
            ]
          : [makeReading(3, '2026-12-16', 'After lunch', 152)],
      pagination: {
        page,
        limit,
        total: 12,
        totalPages: Math.ceil(12 / limit),
      },
    }));
  });

  it('loads the first page and disables Previous', async () => {
    renderPage();

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(listMock).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
    expect(screen.getByText('128')).toBeInTheDocument();
  });

  it('loads the next page when Next is clicked', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');

    await user.click(screen.getByRole('button', { name: /next/i }));

    await waitFor(() => {
      expect(listMock).toHaveBeenLastCalledWith({ page: 2, limit: 10 });
    });
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /previous/i })).toBeEnabled();
  });

  it('resets to page 1 when the page size changes', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');

    await user.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Page 2 of 2');

    await user.selectOptions(screen.getByLabelText(/rows per page/i), '5');

    await waitFor(() => {
      expect(listMock).toHaveBeenLastCalledWith({ page: 1, limit: 5 });
    });
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('applies filters and resets to page 1', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');

    await user.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Page 2 of 2');

    await user.type(screen.getByLabelText('From Date'), '2026-12-17');
    await user.type(screen.getByLabelText('To Date'), '2026-12-18');
    await user.selectOptions(screen.getByLabelText('Time Slot'), 'After lunch');
    await user.type(screen.getByLabelText('Min Value'), '100');
    await user.type(screen.getByLabelText('Max Value'), '200');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(listMock).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        from: '2026-12-17',
        to: '2026-12-18',
        slot: 'After lunch',
        minValue: 100,
        maxValue: 200,
      });
    });
  });

  it('shows a validation error for an invalid filter range', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');
    const callsBefore = listMock.mock.calls.length;

    await user.type(screen.getByLabelText('From Date'), '2026-12-20');
    await user.type(screen.getByLabelText('To Date'), '2026-12-17');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'From date cannot be after To date.'
    );
    expect(listMock).toHaveBeenCalledTimes(callsBefore);
  });

  it('resets filters and reloads the unfiltered list', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Page 1 of 2');

    await user.selectOptions(screen.getByLabelText('Time Slot'), 'Morning (fasting)');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));
    await waitFor(() => {
      expect(listMock).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        slot: 'Morning (fasting)',
      });
    });

    await user.click(screen.getByRole('button', { name: /reset/i }));

    await waitFor(() => {
      expect(listMock).toHaveBeenLastCalledWith({ page: 1, limit: 10 });
    });
    expect(screen.getByLabelText('Time Slot')).toHaveValue('');
  });

  it('shows an empty state and disables both page controls when there are no readings', async () => {
    listMock.mockResolvedValueOnce({
      readings: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    renderPage();

    expect(await screen.findByText('No readings logged yet')).toBeInTheDocument();
    expect(screen.getByText('No pages')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });
});
