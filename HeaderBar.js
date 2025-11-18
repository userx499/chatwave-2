import React from 'react';

export default function HeaderBar({ profilePhoto }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 20px',
      background: '#0ea5a5',
      color: '#fff',
      fontWeight: 600,
      fontSize: 20,
    }}>
      <div>Home</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 18, cursor: 'pointer' }}>🔍</span>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          overflow: 'hidden',
          background: '#fff',
        }}>
          <img
            src={profilePhoto}
            alt="Profile"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>
    </div>
  );
}