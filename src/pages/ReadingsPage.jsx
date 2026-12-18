import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { readingsApi } from '../api/client';
import Sidebar from '../components/Sidebar';
import {
  getGlucoseBand,
  getTodayDateString,
} from '../utils/readingValidation';

const PAGE_SIZES = [5, 10, 20, 50];
const SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];
const EMPTY_FILTERS = { from: '', to: '', slot: '', minValue: '', maxValue: '' };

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

export default function ReadingsPage() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [refreshKey, setRefreshKey] = useState(0);
  const [result, setResult] = useState({ readings: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');

  const fetchReadings = useCallback(
    async (targetPage, targetLimit, activeFilters) => {
      setLoading(true);
      setError('');
      const nonemptyFilters = Object.fromEntries(
        Object.entries(activeFilters).filter(
          ([, value]) => value !== '' && value !== null && value !== undefined
        )
      );
      try {
        const data = await readingsApi.list({
          page: targetPage,
          limit: targetLimit,
          ...nonemptyFilters,
        });
        setResult(data || { readings: [], pagination: {} });
      } catch (err) {
        setResult({ readings: [], pagination: {} });
        setError(err.message || 'Unable to load readings.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchReadings(page, limit, filters);
  }, [page, limit, filters, refreshKey, fetchReadings]);

  function handleLimitChange(e) {
    setLimit(Number(e.target.value));
    setPage(1);
  }

  function handleDraftChange(key, value) {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
    setFilterError('');
  }

  function handleApplyFilters(e) {
    e.preventDefault();

    if (
      draftFilters.from &&
      draftFilters.to &&
      draftFilters.from > draftFilters.to
    ) {
      setFilterError('From date cannot be after To date.');
      return;
    }
    if (
      draftFilters.minValue !== '' &&
      draftFilters.maxValue !== '' &&
      Number(draftFilters.minValue) > Number(draftFilters.maxValue)
    ) {
      setFilterError('Minimum value cannot be greater than maximum value.');
      return;
    }

    setFilters({
      from: draftFilters.from,
      to: draftFilters.to,
      slot: draftFilters.slot,
      minValue:
        draftFilters.minValue === ''
          ? ''
          : Number(draftFilters.minValue),
      maxValue:
        draftFilters.maxValue === ''
          ? ''
          : Number(draftFilters.maxValue),
    });
    setPage(1);
    setRefreshKey((prev) => prev + 1);
  }

  function handleResetFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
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
            <h2>All Readings</h2>
            <p className="muted-text">
              Browse every logged glucose reading across all dates, newest first.
            </p>
          </div>
          <span className="count-badge">{total} total</span>
        </section>

        <section className="card panel-card filter-panel animate-enter">
          <div className="panel-header">
            <div>
              <h3>Filter Readings</h3>
              <p className="muted-text">
                Narrow the list before paging through the results.
              </p>
            </div>
          </div>

          {filterError && (
            <div className="alert-error animate-shake" role="alert">
              {filterError}
            </div>
          )}

          <form className="filters-grid" onSubmit={handleApplyFilters} noValidate>
            <label className="field">
              <span>From Date</span>
              <input
                type="date"
                value={draftFilters.from}
                max={getTodayDateString()}
                onChange={(e) => handleDraftChange('from', e.target.value)}
              />
            </label>

            <label className="field">
              <span>To Date</span>
              <input
                type="date"
                value={draftFilters.to}
                max={getTodayDateString()}
                onChange={(e) => handleDraftChange('to', e.target.value)}
              />
            </label>

            <label className="field">
              <span>Time Slot</span>
              <select
                value={draftFilters.slot}
                onChange={(e) => handleDraftChange('slot', e.target.value)}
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
                value={draftFilters.minValue}
                onChange={(e) => handleDraftChange('minValue', e.target.value)}
              />
            </label>

            <label className="field">
              <span>Max Value</span>
              <input
                type="number"
                min="40"
                max="600"
                placeholder="600"
                value={draftFilters.maxValue}
                onChange={(e) => handleDraftChange('maxValue', e.target.value)}
              />
            </label>

            <div className="filters-actions">
              <button type="submit" className="btn btn-primary btn-sm">
                Apply Filters
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </form>
        </section>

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
              <h4>No readings logged yet</h4>
              <p>Add a reading from the dashboard to see it here.</p>
            </div>
          ) : (
            <div className="readings-table">
              <div className="readings-table-head" aria-hidden="true">
                <span>Date</span>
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
            <label className="pagination-limit" htmlFor="readings-page-size">
              Rows per page
              <select
                id="readings-page-size"
                className="preference-select"
                value={limit}
                onChange={handleLimitChange}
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
