import { motion } from 'motion/react';
import { getGlucoseBand } from '../utils/readingValidation';
import GlucoseLoader from './GlucoseLoader';

export default function ReadingList({
  readings,
  dateLabel,
  loading,
  editingId,
  deletingId,
  onEdit,
  onDelete,
  onAddClick,
}) {
  return (
    <section
      className="card panel-card animate-enter"
      style={{ animationDelay: '180ms' }}
    >
      <div className="panel-header">
        <div>
          <h3>Daily Readings</h3>
          <p className="muted-text">{dateLabel}</p>
        </div>
        <span className="count-badge">{readings.length} / 4 slots</span>
      </div>

      {loading ? (
        <GlucoseLoader label="Preparing your daily readings..." compact />
      ) : readings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            +
          </div>
          <h4>No readings for {dateLabel}</h4>
          <p>
            Add your first reading for Morning, After breakfast, After lunch, or
            After dinner.
          </p>
          {onAddClick && (
            <button
              type="button"
              className="btn btn-primary btn-sm empty-cta-btn"
              onClick={onAddClick}
            >
              + Add Reading
            </button>
          )}
        </div>
      ) : (
        <ul className="reading-list">
          {readings.map((reading, index) => {
            const band = getGlucoseBand(reading.value);
            const isEditing = editingId === reading.id;
            const isDeleting = deletingId === reading.id;

            return (
              <motion.li
                key={reading.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: index * 0.045 }}
                className={`reading-item ${isEditing ? 'editing' : ''}`}
              >
                <div className="reading-main">
                  <div className="reading-slot-row">
                    <span className="reading-slot">{reading.slot}</span>
                    <span className={`band-badge band-${band.tone}`}>
                      {band.label}
                    </span>
                  </div>
                  <div className="reading-value-row">
                    <strong>{reading.value}</strong>
                    <span>mg/dl</span>
                  </div>
                </div>

                <div className="reading-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onEdit(reading)}
                    disabled={isDeleting}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => onDelete(reading.id)}
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
