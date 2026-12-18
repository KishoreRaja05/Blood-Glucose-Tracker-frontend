import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorApi } from '../api/client';
import Sidebar from '../components/Sidebar';
import ReportCard from '../components/ReportCard';
import {
  getTodayDateString,
  shiftDateString,
} from '../utils/readingValidation';

export default function DoctorPatientsPage() {
  const { user, logout } = useAuth();
  const today = getTodayDateString();

  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(today);
  const [report, setReport] = useState(null);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [listError, setListError] = useState('');
  const [reportError, setReportError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingPatients(true);
    doctorApi
      .listPatients()
      .then((data) => {
        if (!active) return;
        const list = data.patients || [];
        setPatients(list);
        if (list.length) setSelectedId(list[0].id);
        setListError('');
      })
      .catch((err) => {
        if (active) setListError(err.message || 'Unable to load patients.');
      })
      .finally(() => {
        if (active) setLoadingPatients(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchReport = useCallback(async (patientId, date) => {
    if (!patientId) return;
    setLoadingReport(true);
    setReportError('');
    try {
      const data = await doctorApi.getPatientReports(patientId, date);
      setReport(data);
    } catch (err) {
      setReport(null);
      setReportError(err.message || 'Unable to load this patient report.');
    } finally {
      setLoadingReport(false);
    }
  }, []);

  useEffect(() => {
    setReport(null);
    fetchReport(selectedId, selectedDate);
  }, [selectedId, selectedDate, fetchReport]);

  const selectedPatient = patients.find((p) => p.id === selectedId);
  const readings = report?.daily?.readings || [];
  const isToday = selectedDate >= today;

  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={logout} />

      <main className="app-main dashboard-container">
        <section className="dashboard-toolbar animate-enter">
          <div>
            <h2>Patient Reports</h2>
            <p className="muted-text">
              Read-only view of glucose reports for your assigned patients.
            </p>
          </div>
          <div className="date-controls">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Previous day"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, -1))}
            >
              &larr;
            </button>
            <input
              type="date"
              className="date-picker"
              aria-label="Select report date"
              value={selectedDate}
              max={today}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Next day"
              disabled={isToday}
              onClick={() => setSelectedDate(shiftDateString(selectedDate, 1))}
            >
              &rarr;
            </button>
            {!isToday && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setSelectedDate(today)}
              >
                Today
              </button>
            )}
          </div>
        </section>

        {listError && (
          <div className="alert-error animate-shake" role="alert">
            {listError}
          </div>
        )}

        <section className="doctor-patients-panel card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Assigned Patients</h3>
              <p className="muted-text">
                {loadingPatients ? 'Loading patients...' : `${patients.length} assigned`}
              </p>
            </div>
          </div>
          {!loadingPatients && patients.length === 0 ? (
            <div className="empty-state">
              <h4>No patients assigned</h4>
              <p>Ask an administrator to assign patients to your account.</p>
            </div>
          ) : (
            <div className="doctor-patient-list">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  type="button"
                  className={`doctor-patient-chip ${
                    patient.id === selectedId ? 'active' : ''
                  }`}
                  aria-pressed={patient.id === selectedId}
                  onClick={() => setSelectedId(patient.id)}
                >
                  <span className="user-avatar" aria-hidden="true">
                    {patient.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="doctor-patient-meta">
                    <strong>{patient.name}</strong>
                    <span>{patient.email}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {reportError && (
          <div className="alert-error animate-shake" role="alert">
            {reportError}
          </div>
        )}

        {selectedPatient && (
          <p className="muted-text doctor-report-caption">
            Viewing <strong>{selectedPatient.name}</strong> &middot; {selectedDate}
          </p>
        )}

        <section className="reports-grid" aria-label="Patient Glucose Reports">
          <ReportCard
            title="Daily Report"
            accent="teal"
            report={report?.daily}
            loading={loadingReport}
            animationDelay={0}
          />
          <ReportCard
            title="Month-to-Date"
            accent="indigo"
            report={report?.monthToDate}
            loading={loadingReport}
            animationDelay={60}
          />
          <ReportCard
            title="Previous Month"
            accent="amber"
            report={report?.monthly}
            loading={loadingReport}
            animationDelay={120}
          />
        </section>

        <section className="card panel-card animate-enter">
          <div className="panel-header">
            <div>
              <h3>Daily Readings</h3>
              <p className="muted-text">Read-only &middot; {selectedDate}</p>
            </div>
            <span className="count-badge">{readings.length} / 4 slots</span>
          </div>
          {loadingReport ? (
            <div className="list-skeleton" aria-busy="true">
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : readings.length === 0 ? (
            <div className="empty-state">
              <h4>No readings for this date</h4>
              <p>Nothing was logged on {selectedDate}.</p>
            </div>
          ) : (
            <ul className="reading-list">
              {readings.map((reading, index) => (
                <li
                  key={reading.id}
                  className="reading-item animate-row"
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <div className="reading-main">
                    <div className="reading-slot-row">
                      <span className="reading-slot">{reading.slot}</span>
                    </div>
                    <div className="reading-value-row">
                      <strong>{reading.value}</strong>
                      <span>mg/dl</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
