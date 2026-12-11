import React, { useId } from 'react';

interface AegisLogoProps {
  className?: string;
}

/**
 * Custom Mission Aegis emblem combining a protective shield,
 * an inclined orbital ring with satellite node, and the architectural letter A.
 */
export const AegisLogo: React.FC<AegisLogoProps> = ({ className = 'w-9 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const shieldGrad = `aegis-shield-${uid}`;
  const orbitGrad = `aegis-orbit-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={shieldGrad} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id={orbitGrad} x1="6" y1="42" x2="58" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      {/* Outer Protective Shield */}
      <path
        d="M32 7L51 14.5V30.5C51 42.8 42.8 52.1 32 56.5C21.2 52.1 13 42.8 13 30.5V14.5L32 7Z"
        fill="rgba(6, 15, 34, 0.82)"
        stroke={`url(#${shieldGrad})`}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Inner Shield Contour */}
      <path
        d="M32 12L46.5 17.8V30.2C46.5 39.8 40.3 47.2 32 51C23.7 47.2 17.5 39.8 17.5 30.2V17.8L32 12Z"
        stroke="rgba(56, 189, 248, 0.22)"
        strokeWidth="1"
      />

      {/* Inclined Satellite Orbit Arc */}
      <ellipse
        cx="32"
        cy="32"
        rx="26.5"
        ry="10.2"
        transform="rotate(-24 32 32)"
        stroke={`url(#${orbitGrad})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Architectural Letter "A" */}
      <path
        d="M23.5 42.5L32 19.5L40.5 42.5"
        stroke="#e0f2fe"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.8 35.5H37.2"
        stroke="#22d3ee"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Orbiting Satellite Node */}
      <circle cx="54.2" cy="21.8" r="2.7" fill="#22d3ee" />
      <circle cx="54.2" cy="21.8" r="5.2" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
};
