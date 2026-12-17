import { getGlucoseBand } from '../utils/readingValidation';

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
        <div className="list-skeleton" aria-busy="true">
          <div className="skeleton-row" />
          <div className="skeleton-row" />
          <div className="skeleton-row" />
        </div>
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
              <li
                key={reading.id}
                className={`reading-item animate-row ${
                  isEditing ? 'editing' : ''
                }`}
                style={{ animationDelay: `${index * 45}ms` }}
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
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
