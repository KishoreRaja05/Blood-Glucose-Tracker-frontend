import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DoctorLoginPage from './DoctorLoginPage';

const loginMock = vi.fn();
const logoutMock = vi.fn();
const navigateMock = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: loginMock, logout: logoutMock }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => navigateMock };
});

describe('DoctorLoginPage', () => {
  beforeEach(() => {
    loginMock.mockReset();
    logoutMock.mockReset();
    navigateMock.mockReset();
    loginMock.mockResolvedValue({
      id: 10,
      name: 'Dr. Meera Iyer',
      email: 'doctor@sweety.app',
      role: 'doctor',
    });
  });

  it('fills the seeded doctor credentials and navigates to /doctor', async () => {
    const user = userEvent.setup();
    render(<DoctorLoginPage />);

    await user.click(screen.getByRole('button', { name: /fill doctor/i }));

    expect(screen.getByLabelText('Doctor Email')).toHaveValue('doctor@sweety.app');
    expect(screen.getByLabelText('Password')).toHaveValue('Password123!');
    expect(loginMock).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole('button', { name: /log in to doctor portal/i })
    );

    expect(loginMock).toHaveBeenCalledWith({
      email: 'doctor@sweety.app',
      password: 'Password123!',
    });
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/doctor');
    });
    expect(logoutMock).not.toHaveBeenCalled();
  });

  it('rejects a patient account and clears the session', async () => {
    loginMock.mockResolvedValueOnce({
      id: 1,
      name: 'Demo Patient',
      email: 'demo@sweety.app',
      role: 'patient',
    });
    const user = userEvent.setup();
    render(<DoctorLoginPage />);

    await user.click(screen.getByRole('button', { name: /fill doctor/i }));
    await user.click(
      screen.getByRole('button', { name: /log in to doctor portal/i })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This portal is for doctor accounts only.'
    );
    expect(logoutMock).toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('shows a login error and stays on the page if the doctor login fails', async () => {
    loginMock.mockRejectedValueOnce(new Error('Demo account is unavailable.'));
    const user = userEvent.setup();
    render(<DoctorLoginPage />);

    await user.click(screen.getByRole('button', { name: /fill doctor/i }));
    await user.click(
      screen.getByRole('button', { name: /log in to doctor portal/i })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demo account is unavailable.'
    );
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
