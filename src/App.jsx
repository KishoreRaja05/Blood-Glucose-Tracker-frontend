import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { readingsApi } from './api/client';
import { useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import GlucoseLoader from './components/GlucoseLoader';
import ReadingModal from './components/ReadingModal';
import { getTodayDateString } from './utils/readingValidation';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ReadingsPage = lazy(() => import('./pages/ReadingsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const DoctorLoginPage = lazy(() => import('./pages/DoctorLoginPage'));
const DoctorPatientsPage = lazy(() => import('./pages/DoctorPatientsPage'));
const DoctorReadingsPage = lazy(() => import('./pages/DoctorReadingsPage'));
const DoctorAnalyticsPage = lazy(() => import('./pages/DoctorAnalyticsPage'));

function GuestOnlyRoute({ user, isDoctor, children }) {
  if (user) {
    return <Navigate to={isDoctor ? '/doctor' : '/dashboard'} replace />;
  }
  return children;
}

function DoctorRoute({ user, isDoctor, children }) {
  if (!user) {
    return <Navigate to="/doctor/login" replace />;
  }
  if (!isDoctor) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function PatientRoute({ user, isDoctor, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (isDoctor) {
    return <Navigate to="/doctor" replace />;
  }
  return children;
}

function DoctorLoginRoute({ user, isDoctor, children }) {
  if (user) {
    return <Navigate to={isDoctor ? '/doctor' : '/dashboard'} replace />;
  }
  return children;
}

function LoadingScreen({ label = 'Loading Sweety...' }) {
  return (
    <div className="loading-screen">
      <GlucoseLoader label={label} />
    </div>
  );
}

export default function App() {
  const { user, loading, isDoctor } = useAuth();
  const canAddReading = !isDoctor;
  const [selectedDate, setSelectedDate] = useState(() => getTodayDateString());
  const [dailyReadings, setDailyReadings] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleDailyReadingsLoaded = useCallback((rows) => {
    setDailyReadings(rows);
  }, []);

  useEffect(() => {
    if (!user || isDoctor) {
      setDailyReadings([]);
      return undefined;
    }
    let active = true;
    readingsApi
      .list({ date: selectedDate })
      .then((res) => {
        if (active) setDailyReadings(res.readings || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, isDoctor, selectedDate, refreshKey]);

  function handleOpenAddModal() {
    setEditingReading(null);
    setModalOpen(true);
  }

  function handleOpenEditModal(reading) {
    setEditingReading(reading);
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
    setEditingReading(null);
  }

  async function handleSaveReading(payload, editId) {
    if (editId) {
      await readingsApi.update(editId, payload);
      setToast('Reading updated.');
    } else {
      await readingsApi.create(payload);
      setToast('Reading saved.');
    }

    handleCloseModal();
    if (payload.date !== selectedDate) {
      setSelectedDate(payload.date);
    }
    setRefreshKey((k) => k + 1);
  }

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen label="Preparing your glucose insights..." />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <GuestOnlyRoute user={user} isDoctor={isDoctor}>
                <LoginPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnlyRoute user={user} isDoctor={isDoctor}>
                <RegisterPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/doctor/login"
            element={
              <DoctorLoginRoute user={user} isDoctor={isDoctor}>
                <DoctorLoginPage />
              </DoctorLoginRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PatientRoute user={user} isDoctor={isDoctor}>
                <DashboardPage
                  selectedDate={selectedDate}
                  onDateChange={setSelectedDate}
                  onOpenAddModal={handleOpenAddModal}
                  onOpenEditModal={handleOpenEditModal}
                  onDailyReadingsLoaded={handleDailyReadingsLoaded}
                  refreshKey={refreshKey}
                  toast={toast}
                  onNotify={setToast}
                />
              </PatientRoute>
            }
          />
          <Route
            path="/readings"
            element={
              <PatientRoute user={user} isDoctor={isDoctor}>
                <ReadingsPage />
              </PatientRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <PatientRoute user={user} isDoctor={isDoctor}>
                <AnalyticsPage
                  selectedDate={selectedDate}
                  onDateChange={setSelectedDate}
                  onOpenAddModal={handleOpenAddModal}
                  refreshKey={refreshKey}
                />
              </PatientRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PatientRoute user={user} isDoctor={isDoctor}>
                <ProfilePage onOpenAddModal={handleOpenAddModal} />
              </PatientRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <DoctorRoute user={user} isDoctor={isDoctor}>
                <DoctorPatientsPage />
              </DoctorRoute>
            }
          />
          <Route
            path="/doctor/readings"
            element={
              <DoctorRoute user={user} isDoctor={isDoctor}>
                <DoctorReadingsPage />
              </DoctorRoute>
            }
          />
          <Route
            path="/doctor/analytics"
            element={
              <DoctorRoute user={user} isDoctor={isDoctor}>
                <DoctorAnalyticsPage />
              </DoctorRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

        {user && canAddReading && (
          <ReadingModal
            isOpen={modalOpen}
            selectedDate={selectedDate}
            dailyReadings={dailyReadings}
            editingReading={editingReading}
            onClose={handleCloseModal}
            onSave={handleSaveReading}
          />
        )}
      </ErrorBoundary>
    </MotionConfig>
  );
}
