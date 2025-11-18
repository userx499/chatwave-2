// src/components/OverflowIcon.jsx
import React from 'react';

export default function OverflowIcon({ size = 24, color = 'currentColor', onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="6" cy="12" r="2" fill={color} />
        <circle cx="12" cy="12" r="2" fill={color} />
        <circle cx="18" cy="12" r="2" fill={color} />
      </svg>
    </button>
  );
}