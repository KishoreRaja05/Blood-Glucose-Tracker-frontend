import { useId } from 'react';

export default function GlucoseLoader({
  label = 'Loading Sweety...',
  compact = false,
}) {
  const uid = useId().replace(/:/g, '');
  const fillId = `loader-fill-${uid}`;
  const glassId = `loader-glass-${uid}`;

  return (
    <div
      className={`glucose-loader ${compact ? 'compact' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="glucose-loader-stage" aria-hidden="true">
        <div className="glucose-loader-halo" />
        <span className="glucose-particle p1" />
        <span className="glucose-particle p2" />
        <span className="glucose-particle p3" />

        <svg
          className="glucose-loader-droplet"
          viewBox="0 0 80 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={fillId} x1="16" y1="10" x2="66" y2="86" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9DDF5" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#8175B7" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#66549B" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={glassId} x1="20" y1="18" x2="48" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          <path
            d="M40 6C40 6 12 37.5 12 58C12 73.5 24.5 86 40 86C55.5 86 68 73.5 68 58C68 37.5 40 6 40 6Z"
            fill={`url(#${fillId})`}
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2"
          />
          <path
            d="M24 54C24 63.5 30.5 72 39 74C29.5 73.5 21 65.5 21 54.5C21 46 27.5 35 34 26C28.5 36.5 24 46 24 54Z"
            fill={`url(#${glassId})`}
          />
          <path
            className="glucose-loader-ecg"
            d="M15 56H28L33 45L39 66L45 48L49 56H65"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!compact && <div className="glucose-loader-brand">Sweety</div>}
      <p className="glucose-loader-label">{label}</p>

      <div className="glucose-loader-track" aria-hidden="true">
        <div className="glucose-loader-bar" />
      </div>
    </div>
  );
}
