import React from 'react';

interface LnEmblemProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  meshPreset?: 'faceted_crystal' | 'orbital_cube' | 'neural_lattice';
}

export function LnEmblem({
  className = '',
  size = 'md',
  meshPreset = 'faceted_crystal',
}: LnEmblemProps) {
  const sizeClass =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'md'
        ? 'w-9 h-9'
        : size === 'lg'
          ? 'w-14 h-14'
          : 'w-44 h-44 sm:w-52 sm:h-52';

  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${sizeClass} ${className}`}
      aria-label="LakNexus LN Monogram"
    >
      <defs>
        <linearGradient id={`ln-left-${uid}`} x1="20" y1="20" x2="100" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="55%" stopColor="#762bee" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id={`ln-right-${uid}`} x1="75" y1="25" x2="178" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f1afff" />
          <stop offset="45%" stopColor="#8504e3" />
          <stop offset="100%" stopColor="#5a00c6" />
        </linearGradient>
        <linearGradient id={`ln-bevel-${uid}`} x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#762bee" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {meshPreset === 'orbital_cube' && (
        <rect
          x="22"
          y="22"
          width="156"
          height="156"
          rx="28"
          stroke={`url(#ln-bevel-${uid})`}
          strokeWidth="2"
          strokeDasharray="8 6"
        />
      )}

      {meshPreset === 'neural_lattice' && (
        <circle
          cx="100"
          cy="100"
          r="86"
          stroke={`url(#ln-bevel-${uid})`}
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
      )}

      {/* Faceted L pillar */}
      <polygon
        points="28,28 56,28 56,144 114,144 128,172 28,172"
        fill={`url(#ln-left-${uid})`}
      />
      <polygon
        points="28,28 42,42 42,158 28,172"
        fill="#3b0764"
        fillOpacity="0.55"
      />
      <polygon
        points="42,158 114,158 128,172 28,172"
        fill="#d2bbff"
        fillOpacity="0.28"
      />

      {/* Faceted N structure */}
      <polygon
        points="70,28 96,28 144,122 144,28 172,28 172,172 146,172 96,76 96,126 70,126"
        fill={`url(#ln-right-${uid})`}
      />
      <polygon
        points="70,28 96,28 146,172 126,172 70,56"
        fill="#e9d5ff"
        fillOpacity="0.22"
      />
      <polygon
        points="144,28 172,28 172,172 158,158 158,42"
        fill="#2e1065"
        fillOpacity="0.45"
      />
    </svg>
  );
}
