export default function ReportCard({
  title,
  accent,
  report,
  loading,
  animationDelay = 0,
}) {
  const stats = report?.stats;
  const rangeLabel = report?.range?.label || '—';
  const hasData = stats && stats.count > 0;

  return (
    <section
      className={`card report-card report-${accent} animate-enter`}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="report-header">
        <div>
          <h3>{title}</h3>
          <p className="range-pill">{rangeLabel}</p>
        </div>
        {hasData && (
          <span className="count-badge">
            {stats.count} {stats.count === 1 ? 'reading' : 'readings'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="stats-skeleton" aria-busy="true">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
      ) : !hasData ? (
        <div className="empty-state compact">
          <div className="empty-icon" aria-hidden="true">
            ~
          </div>
          <p>No readings recorded for this period yet.</p>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-tile">
            <span className="stat-label">Average</span>
            <strong className="stat-value highlight">
              {Number(stats.average).toFixed(1)}
              <small> mg/dl</small>
            </strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Highest</span>
            <strong className="stat-value">
              {stats.highest}
              <small> mg/dl</small>
            </strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Lowest</span>
            <strong className="stat-value">
              {stats.lowest}
              <small> mg/dl</small>
            </strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Readings</span>
            <strong className="stat-value">{stats.count}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
