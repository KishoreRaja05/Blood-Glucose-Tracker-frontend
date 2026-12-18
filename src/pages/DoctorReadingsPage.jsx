import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorApi } from '../api/client';
import Sidebar from '../components/Sidebar';
import DoctorFilters, {
  EMPTY_DOCTOR_FILTERS,
  toDoctorApiFilters,
  validateDoctorFilters,
} from '../components/DoctorFilters';
import { getGlucoseBand } from '../utils/readingValidation';

const PAGE_SIZES = [5, 10, 20, 50];

function formatReadingDate(date) {
  if (!date) return '-';
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function DoctorReadingsPage() {
  const { user, logout } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [listError, setListError] = useState('');
  const [draftFilters, setDraftFilters] = useState(EMPTY_DOCTOR_FILTERS);
  const [filters, setFilters] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [result, setResult] = useState({ readings: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');

  useEffect(() => {
    let active = true;
    doctorApi
      .listPatients()
      .then((data) => {
        if (active) setPatients(data.patients || []);
      })
      .catch((err) => {
        if (active) setListError(err.message || 'Unable to load assigned patients.');
      })
      .finally(() => {
        if (active) setLoadingPatients(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchReadings = useCallback(
    async (targetPage, targetLimit, activeFilters) => {
      setLoading(true);
      setError('');
      try {
        const data = await doctorApi.listReadings({
          page: targetPage,
          limit: targetLimit,
          ...activeFilters,
        });
        setResult(data || { readings: [], pagination: {} });
      } catch (err) {
        setResult({ readings: [], pagination: {} });
        setError(err.message || 'Unable to load patient readings.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchReadings(page, limit, filters);
  }, [page, limit, filters, refreshKey, fetchReadings]);

  function handleFilterChange(key, value) {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
    setFilterError('');
  }

  function handleApplyFilters(e) {
    e.preventDefault();
    const validationError = validateDoctorFilters(draftFilters);
    if (validationError) {
      setFilterError(validationError);
      return;
    }
    setFilters(toDoctorApiFilters(draftFilters));
    setPage(1);
    setRefreshKey((prev) => prev + 1);
  }

  function handleResetFilters() {
    setDraftFilters(EMPTY_DOCTOR_FILTERS);
    setFilters({});
    setFilterError('');
    setPage(1);
    setRefreshKey((prev) => prev + 1);
  }

  const readings = result.readings || [];
  const pagination = result.pagination || {};
  const total = pagination.total ?? 0;
  const totalPages = pagination.totalPages ?? 0;
  const pageLabel = totalPages > 0 ? `Page ${page} of ${totalPages}` : 'No pages';

  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={logout} />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Assigned Patient Readings</h2>
            <p className="muted-text">
              Read-only glucose history across every patient assigned to you.
            </p>
          </div>
          <span className="count-badge">{total} total</span>
        </section>

        {listError && (
          <div className="alert-error animate-shake" role="alert">
            {listError}
          </div>
        )}

        <DoctorFilters
          patients={patients}
          filters={draftFilters}
          onChange={handleFilterChange}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
          error={filterError}
          loadingPatients={loadingPatients}
          title="Filter Patient Readings"
          description="Choose a patient, date range, slot, and value range."
        />

        <section className="card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Reading History</h3>
              <p className="muted-text">
                {loading
                  ? 'Loading readings...'
                  : `Showing ${readings.length} of ${total} readings`}
              </p>
            </div>
          </div>

          {error && (
            <div className="alert-error animate-shake" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="list-skeleton" aria-busy="true">
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : readings.length === 0 ? (
            <div className="empty-state">
              <h4>No readings found</h4>
              <p>Try changing the filters or select another patient.</p>
            </div>
          ) : (
            <div className="readings-table doctor-readings-table">
              <div className="readings-table-head" aria-hidden="true">
                <span>Date</span>
                <span>Patient</span>
                <span>Slot</span>
                <span>Value</span>
                <span>Range</span>
              </div>
              {readings.map((reading, index) => {
                const band = getGlucoseBand(reading.value);
                return (
                  <div
                    key={reading.id}
                    className="readings-table-row animate-row"
                    style={{ animationDelay: `${index * 35}ms` }}
                  >
                    <strong>{formatReadingDate(reading.date)}</strong>
                    <span>{reading.patientName}</span>
                    <span>{reading.slot}</span>
                    <strong className="readings-table-value">
                      {reading.value} <small>mg/dl</small>
                    </strong>
                    <span className={`band-badge band-${band.tone}`}>
                      {band.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pagination-bar">
            <label className="pagination-limit" htmlFor="doctor-readings-page-size">
              Rows per page
              <select
                id="doctor-readings-page-size"
                className="preference-select"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={loading || page <= 1}
              >
                &larr; Previous
              </button>
              <span className="pagination-label" aria-live="polite">
                {pageLabel}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setPage((prev) => prev + 1)}
                disabled={loading || totalPages === 0 || page >= totalPages}
              >
                Next &rarr;
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
