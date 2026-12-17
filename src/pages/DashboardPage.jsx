import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, readingsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import ReportCard from '../components/ReportCard';
import ReadingList from '../components/ReadingList';
import {
  getTodayDateString,
  shiftDateString,
} from '../utils/readingValidation';

export default function DashboardPage({
  selectedDate,
  onDateChange,
  onOpenAddModal,
  onOpenEditModal,
  onDailyReadingsLoaded,
  refreshKey = 0,
  toast = '',
  onNotify,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const today = getTodayDateString();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchDashboard = useCallback(
    async (targetDate) => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await dashboardApi.get(targetDate);
        setDashboard(data);
        onDailyReadingsLoaded?.(data?.daily?.readings || []);
      } catch (err) {
        setLoadError(err.message || 'Unable to load dashboard reports.');
      } finally {
        setLoading(false);
      }
    },
    [onDailyReadingsLoaded]
  );

  useEffect(() => {
    fetchDashboard(selectedDate);
  }, [selectedDate, refreshKey, fetchDashboard]);

  async function handleDeleteReading(id) {
    setDeletingId(id);
    setLoadError('');
    try {
      await readingsApi.remove(id);
      onNotify?.('Reading deleted.');
      await fetchDashboard(selectedDate);
    } catch (err) {
      setLoadError(err.message || 'Failed to delete reading.');
    } finally {
      setDeletingId(null);
    }
  }

  const dailyReadings = dashboard?.daily?.readings || [];
  const dailyLabel = dashboard?.daily?.range?.label || selectedDate;
  const isToday = selectedDate >= today;

  return (
    <div className="app-layout">
      <Sidebar user={user} onAddReading={onOpenAddModal} onLogout={logout} />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Dashboard</h2>
            <p className="muted-text">
              Track your daily slots and view Daily, Month-to-Date, and Monthly
              reports.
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
                aria-label="Select report date"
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

        {toast && (
          <div className="toast-banner animate-enter" role="status">
            {toast}
          </div>
        )}

        {loadError && (
          <div className="alert-error animate-shake" role="alert">
            {loadError}
          </div>
        )}

        <section className="reports-grid" aria-label="Glucose Reports">
          <ReportCard
            title="Daily Report"
            accent="teal"
            report={dashboard?.daily}
            loading={loading}
            animationDelay={0}
          />
          <ReportCard
            title="Month-to-Date"
            accent="indigo"
            report={dashboard?.monthToDate}
            loading={loading}
            animationDelay={60}
          />
          <ReportCard
            title="Previous Month"
            accent="amber"
            report={dashboard?.monthly}
            loading={loading}
            animationDelay={120}
          />
        </section>

        <section className="dashboard-readings-section">
          <div className="readings-section-actions">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => navigate('/analytics')}
            >
              View Monthly Analytics &rarr;
            </button>
          </div>

          <ReadingList
            readings={dailyReadings}
            dateLabel={dailyLabel}
            loading={loading}
            editingId={null}
            deletingId={deletingId}
            onEdit={onOpenEditModal}
            onDelete={handleDeleteReading}
            onAddClick={onOpenAddModal}
          />
        </section>
      </main>
    </div>
  );
}
