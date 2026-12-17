import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PREVIEW_SLOTS = [
  { slot: 'Morning (fasting)', value: 96, band: 'In Range', tone: 'normal' },
  { slot: 'After breakfast', value: 134, band: 'In Range', tone: 'normal' },
  { slot: 'After lunch', value: 152, band: 'Elevated', tone: 'elevated' },
  { slot: 'After dinner', value: 128, band: 'In Range', tone: 'normal' },
];

const FEATURES = [
  {
    icon: '4x',
    title: 'Structured Daily Slots',
    description:
      'Log Morning (fasting), After breakfast, After lunch, and After dinner readings with clear validation between 40 and 600 mg/dl.',
  },
  {
    icon: '3R',
    title: 'Instant Health Reports',
    description:
      'View Daily, Month-to-Date, and Previous Month summaries with highest, lowest, 1-decimal average, and reading counts.',
  },
  {
    icon: '~',
    title: 'Visual Monthly Trends',
    description:
      'Spot daily patterns at a glance with an interactive Recharts glucose trend line and target range reference.',
  },
  {
    icon: 'ID',
    title: 'Private & Scoped to You',
    description:
      'Passwords are protected with bcrypt hashing and every reading and report is isolated to your authenticated account.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your patient account',
    detail: 'Sign up in seconds or jump straight in with the pre-seeded demo account.',
  },
  {
    step: '02',
    title: 'Record up to 4 readings daily',
    detail: 'Pick a slot, enter your mg/dl value, and get instant feedback if anything looks off.',
  },
  {
    step: '03',
    title: 'Review daily & monthly clarity',
    detail: 'Compare today’s slots against month-to-date and previous month averages anytime.',
  },
];

export default function LandingPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlotIdx((prev) => (prev + 1) % PREVIEW_SLOTS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  async function handleTryDemo() {
    setDemoError('');
    setDemoLoading(true);
    try {
      await login({ email: 'demo@sweety.app', password: 'Password123!' });
      navigate('/dashboard');
    } catch (err) {
      setDemoError(err.message || 'Unable to sign in to demo account.');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="landing-shell">
      <div className="landing-bg-orb orb-one" aria-hidden="true" />
      <div className="landing-bg-orb orb-two" aria-hidden="true" />

      <header className="landing-nav animate-enter">
        <div className="landing-nav-inner">
          <button
            type="button"
            className="brand-inline brand-btn"
            onClick={() => navigate('/')}
          >
            <span className="brand-dot" aria-hidden="true">
              S
            </span>
            <div>
              <span className="brand-title">Sweety</span>
              <span className="brand-tag">Blood Glucose Tracker</span>
            </div>
          </button>

          <nav className="landing-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/login')}
            >
              Log In
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/register')}
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero-section">
          <div className="hero-copy animate-enter">
            <span className="hero-badge">
              <span className="hero-badge-dot" aria-hidden="true" />
              4 Daily Slots &bull; Real-Time Reports
            </span>

            <h1 className="hero-headline">
              Keep every blood glucose reading <span>clear, calm, and actionable.</span>
            </h1>

            <p className="hero-lead">
              Sweety helps diabetes patients log up to 4 daily glucose readings,
              prevent duplicate entries, and monitor Daily, Month-to-Date, and
              Previous Month trends in one clean dashboard.
            </p>

            {demoError && (
              <div className="alert-error animate-shake" role="alert">
                {demoError}
              </div>
            )}

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/register')}
              >
                Create Free Account
              </button>
              <button
                type="button"
                className="btn btn-soft btn-lg"
                onClick={handleTryDemo}
                disabled={demoLoading}
              >
                {demoLoading ? 'Launching Demo...' : 'Try Demo Account'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-lg"
                onClick={() => navigate('/login')}
              >
                Log In
              </button>
            </div>

            <div className="hero-metrics">
              <div>
                <strong>40–600</strong>
                <span>mg/dl validated range</span>
              </div>
              <div>
                <strong>4 Slots</strong>
                <span>Morning to Dinner</span>
              </div>
              <div>
                <strong>3 Reports</strong>
                <span>Daily, MTD &amp; Monthly</span>
              </div>
            </div>
          </div>

          <div className="hero-visual animate-enter" style={{ animationDelay: '120ms' }}>
            <div className="preview-card float-card">
              <div className="preview-card-header">
                <div>
                  <span className="preview-eyebrow">Today&apos;s Snapshot</span>
                  <h3>Daily Glucose Log</h3>
                </div>
                <span className="count-badge">4 / 4 slots</span>
              </div>

              <div className="preview-summary-strip">
                <div className="preview-stat">
                  <span>Average</span>
                  <strong>127.5</strong>
                </div>
                <div className="preview-stat">
                  <span>Highest</span>
                  <strong>152</strong>
                </div>
                <div className="preview-stat">
                  <span>Lowest</span>
                  <strong>96</strong>
                </div>
              </div>

              <ul className="preview-slot-list">
                {PREVIEW_SLOTS.map((item, idx) => (
                  <li
                    key={item.slot}
                    className={`preview-slot-row ${
                      idx === activeSlotIdx ? 'highlighted' : ''
                    }`}
                    onMouseEnter={() => setActiveSlotIdx(idx)}
                  >
                    <div>
                      <span className="preview-slot-name">{item.slot}</span>
                      <span className={`band-badge band-${item.tone}`}>
                        {item.band}
                      </span>
                    </div>
                    <strong className="preview-slot-value">
                      {item.value} <small>mg/dl</small>
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <div className="section-heading animate-enter">
            <span className="section-eyebrow">Why Sweety</span>
            <h2>Built around everyday glucose tracking</h2>
            <p className="muted-text">
              Simple enough for fast daily logging, structured enough for
              meaningful monthly insights.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feature, index) => (
              <article
                key={feature.title}
                className="card feature-card animate-enter"
                style={{ animationDelay: `${index * 75}ms` }}
              >
                <div className="feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="landing-section">
          <div className="section-heading animate-enter">
            <span className="section-eyebrow">How It Works</span>
            <h2>Three calm steps each day</h2>
          </div>

          <div className="steps-grid">
            {STEPS.map((item, index) => (
              <article
                key={item.step}
                className="card step-card animate-enter"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <span className="step-number">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cta-banner animate-enter">
          <div>
            <h2>Ready to log today&apos;s readings?</h2>
            <p>
              Create your personal tracker or explore with pre-seeded sample
              data in one click.
            </p>
          </div>
          <div className="cta-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/register')}
            >
              Sign Up Now
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-lg"
              onClick={() => navigate('/login')}
            >
              Log In
            </button>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span>
            <strong>Sweety</strong> &bull; Blood Glucose Tracker
          </span>
          <span className="muted-text">
            4 daily slots &bull; Daily, Month-to-Date &amp; Monthly reports
          </span>
        </div>
      </footer>
    </div>
  );
}
