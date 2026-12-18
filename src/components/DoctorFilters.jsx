import { getTodayDateString } from '../utils/readingValidation';

const SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export const EMPTY_DOCTOR_FILTERS = {
  patientId: '',
  from: '',
  to: '',
  slot: '',
  minValue: '',
  maxValue: '',
};

export function validateDoctorFilters(filters) {
  if (filters.from && filters.to && filters.from > filters.to) {
    return 'From date cannot be after To date.';
  }
  if (
    filters.minValue !== '' &&
    filters.maxValue !== '' &&
    Number(filters.minValue) > Number(filters.maxValue)
  ) {
    return 'Minimum value cannot be greater than maximum value.';
  }
  return '';
}

export function toDoctorApiFilters(filters) {
  const result = {};
  if (filters.patientId !== '') result.patientId = Number(filters.patientId);
  if (filters.from) result.from = filters.from;
  if (filters.to) result.to = filters.to;
  if (filters.slot) result.slot = filters.slot;
  if (filters.minValue !== '') result.minValue = Number(filters.minValue);
  if (filters.maxValue !== '') result.maxValue = Number(filters.maxValue);
  return result;
}

export default function DoctorFilters({
  patients = [],
  filters,
  onChange,
  onApply,
  onReset,
  error = '',
  loadingPatients = false,
  title = 'Filter Assigned Patient Data',
  description = 'Narrow the read-only view before paging through results.',
}) {
  return (
    <section className="card panel-card filter-panel animate-enter">
      <div className="panel-header">
        <div>
          <h3>{title}</h3>
          <p className="muted-text">{description}</p>
        </div>
      </div>

      {error && (
        <div className="alert-error animate-shake" role="alert">
          {error}
        </div>
      )}

      <form className="doctor-filters-grid" onSubmit={onApply} noValidate>
        <label className="field">
          <span>Patient</span>
          <select
            value={filters.patientId}
            onChange={(e) => onChange('patientId', e.target.value)}
          >
            <option value="">All assigned patients</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>From Date</span>
          <input
            type="date"
            max={getTodayDateString()}
            value={filters.from}
            onChange={(e) => onChange('from', e.target.value)}
          />
        </label>

        <label className="field">
          <span>To Date</span>
          <input
            type="date"
            max={getTodayDateString()}
            value={filters.to}
            onChange={(e) => onChange('to', e.target.value)}
          />
        </label>

        <label className="field">
          <span>Time Slot</span>
          <select
            value={filters.slot}
            onChange={(e) => onChange('slot', e.target.value)}
          >
            <option value="">All slots</option>
            {SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Min Value</span>
          <input
            type="number"
            min="40"
            max="600"
            placeholder="40"
            value={filters.minValue}
            onChange={(e) => onChange('minValue', e.target.value)}
          />
        </label>

        <label className="field">
          <span>Max Value</span>
          <input
            type="number"
            min="40"
            max="600"
            placeholder="600"
            value={filters.maxValue}
            onChange={(e) => onChange('maxValue', e.target.value)}
          />
        </label>

        <div className="filters-actions">
          <button type="submit" className="btn btn-primary btn-sm">
            Apply Filters
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onReset}
            disabled={loadingPatients}
          >
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}
