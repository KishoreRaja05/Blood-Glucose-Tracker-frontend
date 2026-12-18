import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from './LoginPage';

const loginMock = vi.fn();
const navigateMock = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: loginMock }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => navigateMock };
});

describe('LoginPage doctor demo', () => {
  beforeEach(() => {
    loginMock.mockReset();
    navigateMock.mockReset();
    loginMock.mockResolvedValue({
      id: 10,
      name: 'Dr. Meera Iyer',
      email: 'doctor@sweety.app',
      role: 'doctor',
    });
  });

  it('fills the seeded doctor credentials and navigates to /doctor on submit', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /fill doctor/i }));

    expect(screen.getByLabelText('Email')).toHaveValue('doctor@sweety.app');
    expect(screen.getByLabelText('Password')).toHaveValue('Password123!');
    expect(loginMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(loginMock).toHaveBeenCalledWith({
      email: 'doctor@sweety.app',
      password: 'Password123!',
    });
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/doctor');
    });
  });

  it('shows a login error and stays on the page if the demo login fails', async () => {
    loginMock.mockRejectedValueOnce(new Error('Demo account is unavailable.'));
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /fill doctor/i }));
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demo account is unavailable.'
    );
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
