import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analyticsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import GlucoseChart from '../components/GlucoseChart';
import GlucoseLoader from '../components/GlucoseLoader';
import {
  getTodayDateString,
  shiftDateString,
} from '../utils/readingValidation';

const BAND_META = [
  { key: 'low', label: 'Low (< 70 mg/dl)', tone: 'low' },
  { key: 'normal', label: 'In Range (70 – 140 mg/dl)', tone: 'normal' },
  { key: 'elevated', label: 'Elevated (141 – 180 mg/dl)', tone: 'elevated' },
  { key: 'high', label: 'High (> 180 mg/dl)', tone: 'high' },
];

export default function AnalyticsPage({
  selectedDate,
  onDateChange,
  onOpenAddModal,
  refreshKey = 0,
}) {
  const { user, logout } = useAuth();
  const today = getTodayDateString();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async (targetDate) => {
    setLoading(true);
    setError('');
    try {
      const data = await analyticsApi.get(targetDate);
      setAnalytics(data);
    } catch (err) {
      setError(err.message || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(selectedDate);
  }, [selectedDate, refreshKey, fetchAnalytics]);

  const mtdStats = analytics?.monthToDate?.stats;
  const prevStats = analytics?.monthly?.stats;
  const bandDist = analytics?.bandDistribution;
  const slotData = (analytics?.slotAverages || []).map((item) => ({
    slot: item.slot.replace('Morning (fasting)', 'Morning'),
    fullSlot: item.slot,
    average: item.average ?? 0,
    count: item.count,
  }));

  const avgDelta =
    mtdStats?.average !== null &&
    mtdStats?.average !== undefined &&
    prevStats?.average !== null &&
    prevStats?.average !== undefined
      ? Number((mtdStats.average - prevStats.average).toFixed(1))
      : null;

  const isToday = selectedDate >= today;

  return (
    <div className="app-layout">
      <Sidebar
        user={user}
        onLogout={logout}
        onAddReading={onOpenAddModal}
      />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Glucose Analytics</h2>
            <p className="muted-text">
              Deep dive into monthly trends, time-of-day patterns, and glucose
              range distribution.
            </p>
          </div>

          <div className="toolbar-right">
            <div className="date-controls">
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Previous day"
                onClick={() => onDateChange(shiftDateString(selectedDate, -1))}
              >
                &larr;
              </button>
              <input
                type="date"
                className="date-picker"
                aria-label="Select analytics date"
                value={selectedDate}
                max={today}
                onChange={(e) => e.target.value && onDateChange(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Next day"
                disabled={isToday}
                onClick={() => onDateChange(shiftDateString(selectedDate, 1))}
              >
                &rarr;
              </button>
              {!isToday && (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => onDateChange(today)}
                >
                  Today
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenAddModal}
            >
              + Add Reading
            </button>
          </div>
        </section>

        {error && (
          <div className="alert-error animate-shake" role="alert">
            {error}
          </div>
        )}

        <section className="reports-grid" aria-label="Analytics Summary">
          <div className="card report-card report-teal animate-enter">
            <div className="report-header">
              <div>
                <h3>Month-to-Date Average</h3>
                <p className="range-pill">
                  {analytics?.monthToDate?.range?.label || '—'}
                </p>
              </div>
              {mtdStats?.count > 0 && (
                <span className="count-badge">{mtdStats.count} readings</span>
              )}
            </div>
            <div className="analytics-kpi-value">
              {loading
                ? '—'
                : mtdStats?.average !== null && mtdStats?.average !== undefined
                ? `${Number(mtdStats.average).toFixed(1)} mg/dl`
                : 'No data'}
            </div>
            {avgDelta !== null && (
              <p className="muted-text">
                {avgDelta === 0
                  ? 'Same as previous month average'
                  : `${avgDelta > 0 ? '+' : ''}${avgDelta} mg/dl vs previous month`}
              </p>
            )}
          </div>

          <div
            className="card report-card report-indigo animate-enter"
            style={{ animationDelay: '60ms' }}
          >
            <div className="report-header">
              <div>
                <h3>Previous Month Average</h3>
                <p className="range-pill">
                  {analytics?.monthly?.range?.label || '—'}
                </p>
              </div>
              {prevStats?.count > 0 && (
                <span className="count-badge">{prevStats.count} readings</span>
              )}
            </div>
            <div className="analytics-kpi-value">
              {loading
                ? '—'
                : prevStats?.average !== null && prevStats?.average !== undefined
                ? `${Number(prevStats.average).toFixed(1)} mg/dl`
                : 'No data'}
            </div>
            {prevStats?.count > 0 && (
              <p className="muted-text">
                Range: {prevStats.lowest} – {prevStats.highest} mg/dl
              </p>
            )}
          </div>

          <div
            className="card report-card report-amber animate-enter"
            style={{ animationDelay: '120ms' }}
          >
            <div className="report-header">
              <div>
                <h3>In-Range Rate (MTD)</h3>
                <p className="range-pill">70 – 140 mg/dl target</p>
              </div>
            </div>
            <div className="analytics-kpi-value">
              {loading
                ? '—'
                : bandDist && bandDist.total > 0
                ? `${Math.round((bandDist.normal / bandDist.total) * 100)}%`
                : 'No data'}
            </div>
            {bandDist && bandDist.total > 0 && (
              <p className="muted-text">
                {bandDist.normal} of {bandDist.total} readings in target range
              </p>
            )}
          </div>
        </section>

        <GlucoseChart
          readings={analytics?.readings || []}
          rangeLabel={analytics?.monthToDate?.range?.label}
          loading={loading}
        />

        <section className="analytics-grid">
          <div
            className="card panel-card animate-enter"
            style={{ animationDelay: '180ms' }}
          >
            <div className="panel-header">
              <div>
                <h3>Average by Meal Slot</h3>
                <p className="muted-text">
                  Compare fasting vs post-meal averages (Month-to-Date)
                </p>
              </div>
            </div>

            {loading ? (
              <GlucoseLoader label="Loading meal slot averages..." compact />
            ) : !bandDist || bandDist.total === 0 ? (
              <div className="empty-state compact">
                <p>Log readings to compare averages across all 4 slots.</p>
              </div>
            ) : (
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={256}>
                  <BarChart
                    data={slotData}
                    margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="slotBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8175B7" />
                        <stop offset="100%" stopColor="#66549B" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAE5F2" />
                    <XAxis
                      dataKey="slot"
                      tick={{ fontSize: 12, fill: '#77738A' }}
                      stroke="#D8D0E8"
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#77738A' }}
                      stroke="#D8D0E8"
                    />
                    <Tooltip
                      formatter={(val) => [`${val} mg/dl`, 'Average']}
                      labelFormatter={(_label, payload) =>
                        payload?.[0]?.payload?.fullSlot || _label
                      }
                      contentStyle={{
                        background: 'rgba(255, 255, 255, 0.94)',
                        border: '1px solid #EAE5F2',
                        borderRadius: '11px',
                        boxShadow: '0 10px 28px rgba(102, 84, 155, 0.12)',
                      }}
                    />
                    <Bar
                      dataKey="average"
                      fill="url(#slotBarGrad)"
                      radius={[10, 10, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={750}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div
            className="card panel-card animate-enter"
            style={{ animationDelay: '220ms' }}
          >
            <div className="panel-header">
              <div>
                <h3>Range Distribution</h3>
                <p className="muted-text">
                  Breakdown of readings across glucose zones (Month-to-Date)
                </p>
              </div>
            </div>

            {loading ? (
              <GlucoseLoader label="Calculating range distribution..." compact />
            ) : !bandDist || bandDist.total === 0 ? (
              <div className="empty-state compact">
                <p>No readings available yet to calculate range breakdown.</p>
              </div>
            ) : (
              <ul className="band-breakdown-list">
                {BAND_META.map((band) => {
                  const count = bandDist[band.key] || 0;
                  const pct = Math.round((count / bandDist.total) * 100);
                  return (
                    <li key={band.key} className="band-breakdown-item">
                      <div className="band-breakdown-head">
                        <span className={`band-badge band-${band.tone}`}>
                          {band.label}
                        </span>
                        <strong>
                          {count} ({pct}%)
                        </strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill fill-${band.tone}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
