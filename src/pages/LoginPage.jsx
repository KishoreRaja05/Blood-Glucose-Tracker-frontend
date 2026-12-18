import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandDroplet from '../components/BrandDroplet';

export default function LoginPage() {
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
      if (loggedInUser?.role === 'doctor') {
        logout();
        setError('Doctor accounts must use the doctor portal to sign in.');
        return;
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail('demo@sweety.app');
    setPassword('Password123!');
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
            <p className="muted-text">Daily Blood Glucose Tracker</p>
          </div>
        </div>

        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">
          Sign in to record your daily readings and review monthly trends.
        </p>

        {error && (
          <div className="alert-error animate-shake" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form" noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
            {submitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        <div className="demo-box">
          <div>
            <strong>Patient Demo:</strong> <code>demo@sweety.app</code> /{' '}
            <code>Password123!</code>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={fillDemoCredentials}
          >
            Fill Demo
          </button>
        </div>

        <p className="auth-switch">
          Are you a doctor?{' '}
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate('/doctor/login')}
          >
            Go to Doctor Portal
          </button>
        </p>

        <p className="auth-switch">
          New to Sweety?{' '}
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate('/register')}
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}
