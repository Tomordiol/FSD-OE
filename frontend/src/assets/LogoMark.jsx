import React from 'react';

export function LogoMark({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#059669" />
      <path
        d="M24 10L29.5 18.5H26V24H22V18.5H18.5L24 10Z"
        fill="#ECFDF5"
      />
      <path
        d="M14 27C14 23.6863 16.6863 21 20 21H28C31.3137 21 34 23.6863 34 27V32C34 34.2091 32.2091 36 30 36H18C15.7909 36 14 34.2091 14 32V27Z"
        stroke="#ECFDF5"
        strokeWidth="2.4"
      />
      <circle cx="20" cy="28.5" r="1.8" fill="#A7F3D0" />
      <circle cx="28" cy="28.5" r="1.8" fill="#A7F3D0" />
      <path d="M21 32.5H27" stroke="#A7F3D0" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
