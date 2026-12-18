import { useId } from 'react';

export default function BrandDroplet({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `sweety-drop-${uid}`;

  return (
    <span className={`brand-droplet ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={gradId} x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E9DDF5" />
            <stop offset="100%" stopColor="#C9BDE8" />
          </linearGradient>
        </defs>
        <path
          d="M24 6C24 6 11 21 11 30.2C11 37.3 16.8 43 24 43C31.2 43 37 37.3 37 30.2C37 21 24 6 24 6Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M17.5 29.8C17.5 33.6 20.4 36.6 24 36.6"
          stroke="rgba(102, 84, 155, 0.45)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
