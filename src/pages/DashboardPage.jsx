import { useCallback, useEffect, useState } from 'react';
import { readingsApi, reportsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import ReportCard from '../components/ReportCard';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import GlucoseChart from '../components/GlucoseChart';
import {
  getTodayDateString,
  shiftDateString,
} from '../utils/readingValidation';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [reports, setReports] = useState(null);
  const [trendReadings, setTrendReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState('');

  const fetchReports = useCallback(async (targetDate) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await reportsApi.getByDate(targetDate);
      setReports(data);

      const mtd = data?.monthToDate?.range;
      if (mtd?.from && mtd?.to) {
        const trendRes = await readingsApi.list({
          from: mtd.from,
          to: mtd.to,
          limit: 150,
        });
        setTrendReadings(trendRes.readings || []);
      } else {
        setTrendReadings([]);
      }
    } catch (err) {
      setLoadError(err.message || 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports(selectedDate);
  }, [selectedDate, fetchReports]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleSaveReading(payload, editId) {
    if (editId) {
      await readingsApi.update(editId, payload);
      setToast('Reading updated.');
      setEditingReading(null);
    } else {
      await readingsApi.create(payload);
      setToast('Reading saved.');
    }

    if (payload.date !== selectedDate) {
      setSelectedDate(payload.date);
    } else {
      await fetchReports(selectedDate);
    }
  }

  async function handleDeleteReading(id) {
    setDeletingId(id);
    setLoadError('');
    try {
      await readingsApi.remove(id);
      if (editingReading?.id === id) {
        setEditingReading(null);
      }
      setToast('Reading deleted.');
      await fetchReports(selectedDate);
    } catch (err) {
      setLoadError(err.message || 'Failed to delete reading.');
    } finally {
      setDeletingId(null);
    }
  }

  function handleDateChange(nextDate) {
    if (!nextDate) return;
    setEditingReading(null);
    setSelectedDate(nextDate);
  }

  const dailyReadings = reports?.daily?.readings || [];
  const dailyLabel = reports?.daily?.range?.label || selectedDate;
  const isToday = selectedDate >= today;

  return (
    <div className="page-shell">
      <Navbar user={user} onLogout={logout} />

      <main className="dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Glucose Overview</h2>
            <p className="muted-text">
              View daily, month-to-date, and previous month reports.
            </p>
          </div>

          <div className="date-controls">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Previous day"
              onClick={() => handleDateChange(shiftDateString(selectedDate, -1))}
            >
              &larr;
            </button>
            <input
              type="date"
              className="date-picker"
              aria-label="Select report date"
              value={selectedDate}
              max={today}
              onChange={(e) => handleDateChange(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Next day"
              disabled={isToday}
              onClick={() => handleDateChange(shiftDateString(selectedDate, 1))}
            >
              &rarr;
            </button>
            {!isToday && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => handleDateChange(today)}
              >
                Today
              </button>
            )}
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
            report={reports?.daily}
            loading={loading}
            animationDelay={0}
          />
          <ReportCard
            title="Month-to-Date"
            accent="indigo"
            report={reports?.monthToDate}
            loading={loading}
            animationDelay={60}
          />
          <ReportCard
            title="Previous Month"
            accent="amber"
            report={reports?.monthly}
            loading={loading}
            animationDelay={120}
          />
        </section>

        <section className="workspace-grid">
          <ReadingForm
            selectedDate={selectedDate}
            dailyReadings={dailyReadings}
            editingReading={editingReading}
            onCancelEdit={() => setEditingReading(null)}
            onSave={handleSaveReading}
          />
          <ReadingList
            readings={dailyReadings}
            dateLabel={dailyLabel}
            loading={loading}
            editingId={editingReading?.id ?? null}
            deletingId={deletingId}
            onEdit={(reading) => setEditingReading(reading)}
            onDelete={handleDeleteReading}
          />
        </section>

        <GlucoseChart
          readings={trendReadings}
          rangeLabel={reports?.monthToDate?.range?.label}
          loading={loading}
        />
      </main>
    </div>
  );
}
