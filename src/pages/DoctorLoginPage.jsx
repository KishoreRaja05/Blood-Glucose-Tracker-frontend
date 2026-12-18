import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandDroplet from '../components/BrandDroplet';

const DEMO_DOCTOR_EMAIL = 'doctor@sweety.app';
const DEMO_DOCTOR_PASSWORD = 'Password123!';

export default function DoctorLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      if (loggedInUser?.role !== 'doctor') {
        logout();
        setError(
          'This portal is for doctor accounts only. Please use the patient login.'
        );
        return;
      }
      navigate('/doctor');
    } catch (err) {
      setError(err.message || 'Unable to sign in to the doctor portal.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDoctorCredentials() {
    setEmail(DEMO_DOCTOR_EMAIL);
    setPassword(DEMO_DOCTOR_PASSWORD);
    setError('');
  }

  return (
    <div className="auth-layout">
      <div className="auth-card animate-enter">
        <button
          type="button"
          className="auth-back-btn"
          onClick={() => navigate('/')}
        >
          &larr; Back to Home
        </button>

        <div className="brand-mark">
          <BrandDroplet />
          <div>
            <h1>Sweety</h1>
            <p className="muted-text">Doctor Portal</p>
          </div>
        </div>

        <h2 className="auth-title">Doctor sign in</h2>
        <p className="auth-subtitle">
          Sign in to view read-only glucose reports for your assigned patients.
        </p>

        {error && (
          <div className="alert-error animate-shake" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form" noValidate>
          <label className="field">
            <span>Doctor Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@example.com"
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </label>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Log In to Doctor Portal'}
          </button>
        </form>

        <div className="demo-box">
          <div>
            <strong>Doctor Demo:</strong> <code>{DEMO_DOCTOR_EMAIL}</code> /{' '}
            <code>{DEMO_DOCTOR_PASSWORD}</code>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={fillDoctorCredentials}
          >
            Fill Doctor
          </button>
        </div>

        <p className="auth-switch">
          Looking for the patient app?{' '}
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate('/login')}
          >
            Patient login
          </button>
        </p>
      </div>
    </div>
  );
}
