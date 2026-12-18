import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import BrandDroplet from './BrandDroplet';

function NavIcon({ name }) {
  if (name === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="sidebar-icon">
        <path
          d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (name === 'readings') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="sidebar-icon">
        <path
          d="M4 5h2v2H4V5zm0 6h2v2H4v-2zm0 6h2v2H4v-2zm4-12h12v2H8V5zm0 6h12v2H8v-2zm0 6h12v2H8v-2z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (name === 'analytics') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="sidebar-icon">
        <path
          d="M4 19h16v2H2V3h2v16zm4-4h3v3H8v-3zm5-5h3v8h-3v-8zm5-4h3v12h-3V6z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (name === 'patients') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="sidebar-icon">
        <path
          d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm0 2c-3.3 0-6 1.8-6 4v2h12v-2c0-2.2-2.7-4-6-4zm7-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-.6 0-1.2.1-1.7.3 1.6 1 2.7 2.4 2.7 4.2V19h5v-2c0-2.2-2.7-4-6-4z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="sidebar-icon">
      <path
        d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2.25c-3.87 0-7 2.02-7 4.5V20h14v-1.25c0-2.48-3.13-4.5-7-4.5z"
        fill="currentColor"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: 'dashboard', path: '/dashboard', label: 'Dashboard' },
  { id: 'readings', path: '/readings', label: 'All Readings' },
  { id: 'analytics', path: '/analytics', label: 'Analytics' },
  { id: 'profile', path: '/profile', label: 'Profile' },
];

export default function Sidebar({ user, onAddReading, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isDoctor = user?.role === 'doctor';
  const homePath = isDoctor ? '/doctor' : '/dashboard';
  const canAddReading = Boolean(onAddReading) && !isDoctor;
  const navItems = isDoctor
    ? [
        { id: 'patients', path: '/doctor', label: 'Patients' },
        { id: 'readings', path: '/doctor/readings', label: 'All Readings' },
        { id: 'analytics', path: '/doctor/analytics', label: 'Analytics' },
      ]
    : NAV_ITEMS;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  function handleNavClick(path) {
    setMobileOpen(false);
    navigate(path);
  }

  function handleAddClick() {
    setMobileOpen(false);
    onAddReading?.();
  }

  function handleLogoutClick() {
    setMobileOpen(false);
    onLogout?.();
    navigate('/');
  }

  return (
    <>
      <div className="mobile-drawer-bar">
        <button
          type="button"
          className="btn btn-ghost btn-sm mobile-menu-btn"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
        >
          <span className="hamburger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          Menu
        </button>

        <button
          type="button"
          className="brand-inline brand-btn"
          onClick={() => handleNavClick(homePath)}
        >
          <BrandDroplet />
          <span className="brand-title">Sweety</span>
        </button>

        {canAddReading && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleAddClick}
          >
            + Add
          </button>
        )}
      </div>

      {mobileOpen && (
        <div
          className="sidebar-backdrop animate-fade"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Primary Sidebar"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <button
              type="button"
              className="brand-inline brand-btn"
              onClick={() => handleNavClick(homePath)}
            >
              <BrandDroplet />
              <div>
                <span className="brand-title">Sweety</span>
                <span className="brand-tag">Glucose Tracker</span>
              </div>
            </button>

            <button
              type="button"
              className="sidebar-close-btn"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
            >
              &times;
            </button>
          </div>

          {canAddReading && (
            <button
              type="button"
              className="btn btn-primary btn-block sidebar-add-btn"
              onClick={handleAddClick}
            >
              + Add Reading
            </button>
          )}

          <nav className="sidebar-nav" aria-label="App Navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.path)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="sidebar-link-content">
                    <NavIcon name={item.id} />
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-user-card"
            title={`${user.email} - ${isDoctor ? 'Open Patient Portal' : 'Open Profile'}`}
            onClick={() => handleNavClick(isDoctor ? '/doctor' : '/profile')}
          >
            <span className="user-avatar" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="sidebar-user-meta">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-block btn-sm"
            onClick={handleLogoutClick}
          >
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}
