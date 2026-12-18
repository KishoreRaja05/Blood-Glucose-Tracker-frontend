import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorApi } from '../api/client';
import Sidebar from '../components/Sidebar';
import DoctorFilters, {
  EMPTY_DOCTOR_FILTERS,
  toDoctorApiFilters,
  validateDoctorFilters,
} from '../components/DoctorFilters';

const BAND_META = [
  { key: 'low', label: 'Low (< 70)', tone: 'low' },
  { key: 'normal', label: 'In Range (70 – 140)', tone: 'normal' },
  { key: 'elevated', label: 'Elevated (141 – 180)', tone: 'elevated' },
  { key: 'high', label: 'High (> 180)', tone: 'high' },
];

function displayValue(value, suffix = '') {
  if (value === null || value === undefined) return '—';
  return `${value}${suffix}`;
}

export default function DoctorAnalyticsPage() {
  const { user, logout } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [listError, setListError] = useState('');
  const [draftFilters, setDraftFilters] = useState(EMPTY_DOCTOR_FILTERS);
  const [filters, setFilters] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [analytics, setAnalytics] = useState(null);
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

  const fetchAnalytics = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorApi.getAnalytics(activeFilters);
      setAnalytics(data);
    } catch (err) {
      setAnalytics(null);
      setError(err.message || 'Unable to load assigned patient analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(filters);
  }, [filters, refreshKey, fetchAnalytics]);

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
    setRefreshKey((prev) => prev + 1);
  }

  function handleResetFilters() {
    setDraftFilters(EMPTY_DOCTOR_FILTERS);
    setFilters({});
    setFilterError('');
    setRefreshKey((prev) => prev + 1);
  }

  const stats = analytics?.stats || null;
  const slotAverages = analytics?.slotAverages || [];
  const byPatient = analytics?.byPatient || [];
  const bandDistribution = analytics?.bandDistribution || {
    low: 0,
    normal: 0,
    elevated: 0,
    high: 0,
    total: 0,
  };

  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={logout} />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Assigned Patient Analytics</h2>
            <p className="muted-text">
              Read-only trends, slot patterns, and range distribution across all
              assigned patients.
            </p>
          </div>
          <span className="count-badge">
            {displayValue(stats?.count, ' readings')}
          </span>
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
          title="Filter Analytics"
          description="Apply the same patient, date, slot, and value filters to every metric."
        />

        {error && (
          <div className="alert-error animate-shake" role="alert">
            {error}
          </div>
        )}

        <section className="reports-grid" aria-label="Assigned patient analytics summary">
          <div className="card report-card report-teal animate-enter">
            <div className="report-header">
              <div>
                <h3>Average Glucose</h3>
                <p className="range-pill">Filtered readings</p>
              </div>
            </div>
            <div className="analytics-kpi-value">
              {loading ? '—' : displayValue(stats?.average, ' mg/dl')}
            </div>
          </div>

          <div
            className="card report-card report-indigo animate-enter"
            style={{ animationDelay: '60ms' }}
          >
            <div className="report-header">
              <div>
                <h3>Highest / Lowest</h3>
                <p className="range-pill">Same filtered set</p>
              </div>
            </div>
            <div className="analytics-kpi-value">
              {loading
                ? '—'
                : `${displayValue(stats?.highest)} / ${displayValue(stats?.lowest)}`}
            </div>
            <p className="muted-text">mg/dl</p>
          </div>

          <div
            className="card report-card report-amber animate-enter"
            style={{ animationDelay: '120ms' }}
          >
            <div className="report-header">
              <div>
                <h3>In-Range Rate</h3>
                <p className="range-pill">70 – 140 mg/dl target</p>
              </div>
            </div>
            <div className="analytics-kpi-value">
              {loading || !bandDistribution.total
                ? '—'
                : `${Math.round(
                    (bandDistribution.normal / bandDistribution.total) * 100
                  )}%`}
            </div>
            <p className="muted-text">{bandDistribution.total} readings</p>
          </div>
        </section>

        <section className="card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Glucose Range Distribution</h3>
              <p className="muted-text">
                Read-only breakdown of the filtered readings.
              </p>
            </div>
          </div>
          <div className="band-bars">
            {BAND_META.map((band) => {
              const count = bandDistribution[band.key] || 0;
              const percent = bandDistribution.total
                ? Math.round((count / bandDistribution.total) * 100)
                : 0;
              return (
                <div key={band.key} className="band-bar-row">
                  <span className={`band-badge band-${band.tone}`}>
                    {band.label}
                  </span>
                  <div className="band-bar-track" aria-hidden="true">
                    <div
                      className={`band-bar-fill band-fill-${band.tone}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Slot Averages</h3>
              <p className="muted-text">Patterns by time of day.</p>
            </div>
          </div>
          <div className="readings-table">
            <div className="readings-table-head" aria-hidden="true">
              <span>Slot</span>
              <span>Count</span>
              <span>Average</span>
              <span>Highest / Lowest</span>
            </div>
            {slotAverages.map((slot) => (
              <div key={slot.slot} className="readings-table-row">
                <strong>{slot.slot}</strong>
                <span>{slot.count}</span>
                <strong className="readings-table-value">
                  {displayValue(slot.average)}
                </strong>
                <span>
                  {displayValue(slot.highest)} / {displayValue(slot.lowest)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Patient Summary</h3>
              <p className="muted-text">
                {loading ? 'Loading...' : `${byPatient.length} assigned patient(s)`}
              </p>
            </div>
          </div>
          {byPatient.length === 0 ? (
            <div className="empty-state">
              <h4>No assigned patients</h4>
              <p>Ask an administrator to assign patients to your account.</p>
            </div>
          ) : (
            <div className="readings-table doctor-readings-table">
              <div className="readings-table-head" aria-hidden="true">
                <span>Patient</span>
                <span>Email</span>
                <span>Readings</span>
                <span>Average</span>
              </div>
              {byPatient.map((patient) => (
                <div key={patient.id} className="readings-table-row">
                  <strong>{patient.name}</strong>
                  <span>{patient.email}</span>
                  <span>{patient.stats?.count ?? 0}</span>
                  <strong className="readings-table-value">
                    {displayValue(patient.stats?.average, ' mg/dl')}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
