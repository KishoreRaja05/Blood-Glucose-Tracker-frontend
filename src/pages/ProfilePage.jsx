import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { readingsApi, reportsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { getTodayDateString } from '../utils/readingValidation';

function formatMemberSince(isoDate) {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ProfilePage({ onOpenAddModal }) {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [nameMessage, setNameMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [summary, setSummary] = useState({
    loading: true,
    totalReadings: 0,
    todayCount: 0,
    mtdAverage: null,
  });

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  useEffect(() => {
    let active = true;
    const today = getTodayDateString();

    Promise.all([
      readingsApi.list({ page: 1, limit: 1 }),
      reportsApi.getByDate(today),
    ])
      .then(([paginated, reports]) => {
        if (!active) return;
        setSummary({
          loading: false,
          totalReadings: paginated?.pagination?.total ?? 0,
          todayCount: reports?.daily?.stats?.count ?? 0,
          mtdAverage: reports?.monthToDate?.stats?.average ?? null,
        });
      })
      .catch(() => {
        if (active) {
          setSummary((prev) => ({ ...prev, loading: false }));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSaveName(e) {
    e.preventDefault();
    setNameError('');
    setNameMessage('');

    if (!name.trim()) {
      setNameError('Name is required.');
      return;
    }

    setSavingName(true);
    try {
      await updateProfile({ name: name.trim() });
      setNameMessage('Profile name updated successfully.');
    } catch (err) {
      setNameError(err.message || 'Unable to update profile name.');
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (!currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage('Password updated successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        user={user}
        onAddReading={onOpenAddModal}
        onLogout={logout}
      />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>User Profile</h2>
            <p className="muted-text">
              Manage your personal details, password, and account activity.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/dashboard')}
          >
            &larr; Back to Dashboard
          </button>
        </section>

        <section className="card profile-hero animate-enter">
          <div className="profile-identity">
            <div className="profile-avatar-lg" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3>{user.name}</h3>
              <p className="muted-text">{user.email}</p>
              <span className="range-pill">
                Member since {formatMemberSince(user.createdAt)}
              </span>
            </div>
          </div>

          <div className="profile-kpis">
            <div className="stat-tile">
              <span className="stat-label">Total Logged</span>
              <strong className="stat-value">
                {summary.loading ? '—' : summary.totalReadings}
              </strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Today&apos;s Slots</span>
              <strong className="stat-value">
                {summary.loading ? '—' : `${summary.todayCount} / 4`}
              </strong>
            </div>
            <div className="stat-tile">
              <span className="stat-label">MTD Average</span>
              <strong className="stat-value highlight">
                {summary.loading
                  ? '—'
                  : summary.mtdAverage !== null
                  ? `${Number(summary.mtdAverage).toFixed(1)} mg/dl`
                  : 'No data'}
              </strong>
            </div>
          </div>
        </section>

        <section className="profile-grid">
          <div className="card panel-card animate-enter" style={{ animationDelay: '70ms' }}>
            <div className="panel-header">
              <div>
                <h3>Profile Information</h3>
                <p className="muted-text">Update how your name appears in Sweety.</p>
              </div>
            </div>

            {nameError && (
              <div className="alert-error animate-shake" role="alert">
                {nameError}
              </div>
            )}
            {nameMessage && (
              <div className="toast-banner animate-enter" role="status">
                {nameMessage}
              </div>
            )}

            <form onSubmit={handleSaveName} className="stack-form" noValidate>
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError('');
                    setNameMessage('');
                  }}
                  placeholder="Your full name"
                />
              </label>

              <label className="field">
                <span>Email Address</span>
                <input type="email" value={user.email} disabled />
              </label>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingName}
              >
                {savingName ? 'Saving...' : 'Save Name'}
              </button>
            </form>
          </div>

          <div className="card panel-card animate-enter" style={{ animationDelay: '130ms' }}>
            <div className="panel-header">
              <div>
                <h3>Change Password</h3>
                <p className="muted-text">
                  Use at least 6 characters to keep your account secure.
                </p>
              </div>
            </div>

            {passwordError && (
              <div className="alert-error animate-shake" role="alert">
                {passwordError}
              </div>
            )}
            {passwordMessage && (
              <div className="toast-banner animate-enter" role="status">
                {passwordMessage}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="stack-form" noValidate>
              <label className="field">
                <span>Current Password</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPasswordError('');
                    setPasswordMessage('');
                  }}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
              </label>

              <label className="field">
                <span>New Password</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordError('');
                    setPasswordMessage('');
                  }}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
              </label>

              <label className="field">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordError('');
                    setPasswordMessage('');
                  }}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
              </label>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingPassword}
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
