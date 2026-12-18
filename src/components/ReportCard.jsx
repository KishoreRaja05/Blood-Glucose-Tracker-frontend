import { motion } from 'motion/react';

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
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: animationDelay / 1000, ease: [0.22, 1, 0.36, 1] }}
      className={`card report-card report-${accent}`}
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
            <motion.strong
              key={`avg-${stats.average}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="stat-value highlight"
            >
              {Number(stats.average).toFixed(1)}
              <small> mg/dl</small>
            </motion.strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Highest</span>
            <motion.strong
              key={`high-${stats.highest}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="stat-value"
            >
              {stats.highest}
              <small> mg/dl</small>
            </motion.strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Lowest</span>
            <motion.strong
              key={`low-${stats.lowest}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="stat-value"
            >
              {stats.lowest}
              <small> mg/dl</small>
            </motion.strong>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Readings</span>
            <motion.strong
              key={`cnt-${stats.count}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="stat-value"
            >
              {stats.count}
            </motion.strong>
          </div>
        </div>
      )}
    </motion.section>
  );
}
