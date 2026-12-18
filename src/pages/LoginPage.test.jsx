import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from './LoginPage';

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

describe('LoginPage patient login', () => {
  beforeEach(() => {
    loginMock.mockReset();
    logoutMock.mockReset();
    navigateMock.mockReset();
    loginMock.mockResolvedValue({
      id: 1,
      name: 'Demo Patient',
      email: 'demo@sweety.app',
      role: 'patient',
    });
  });

  it('fills the demo credentials and navigates to /dashboard on submit', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /fill demo/i }));

    expect(screen.getByLabelText('Email')).toHaveValue('demo@sweety.app');
    expect(screen.getByLabelText('Password')).toHaveValue('Password123!');
    expect(loginMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /^log in$/i }));

    expect(loginMock).toHaveBeenCalledWith({
      email: 'demo@sweety.app',
      password: 'Password123!',
    });
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('links to the dedicated doctor portal', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /doctor portal/i }));

    expect(navigateMock).toHaveBeenCalledWith('/doctor/login');
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('rejects a doctor account and sends it to the doctor portal login', async () => {
    loginMock.mockResolvedValueOnce({
      id: 10,
      name: 'Dr. Meera Iyer',
      email: 'doctor@sweety.app',
      role: 'doctor',
    });
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByLabelText('Email'), 'doctor@sweety.app');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.click(screen.getByRole('button', { name: /^log in$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Doctor accounts must use the doctor portal to sign in.'
    );
    expect(logoutMock).toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('shows a login error and stays on the page if login fails', async () => {
    loginMock.mockRejectedValueOnce(new Error('Invalid email or password.'));
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /fill demo/i }));
    await user.click(screen.getByRole('button', { name: /^log in$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password.'
    );
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
