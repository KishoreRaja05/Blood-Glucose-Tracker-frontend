export default function Navbar({ user, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-inline">
          <span className="brand-dot" aria-hidden="true">
            S
          </span>
          <div>
            <span className="brand-title">Sweety</span>
            <span className="brand-tag">Glucose Tracker</span>
          </div>
        </div>

        <div className="topbar-actions">
          <div className="user-pill" title={user.email}>
            <span className="user-avatar" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="user-name">{user.name}</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
}
