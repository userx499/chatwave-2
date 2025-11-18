import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function DownloadModal({ open, onClose, movieTitle }) {
  const navigate = useNavigate();
  if (!open) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#0f172a',
        padding: 24,
        borderRadius: 12,
        width: '100%',
        maxWidth: 420,
        color: '#e2e8f0',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      }}>
        <h3 style={{ marginBottom: 12 }}>⬇ Download "{movieTitle}"</h3>
        <p style={{ fontSize: 14, marginBottom: 20 }}>
          Would you like to view your downloads or cancel?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button onClick={onClose} style={{
            background: '#ef4444',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            color: '#fff',
            cursor: 'pointer',
          }}>Cancel Download</button>
          <button onClick={() => navigate('/downloads')} style={{
            background: '#22c55e',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            color: '#fff',
            cursor: 'pointer',
          }}>View Downloads</button>
        </div>
      </div>
    </div>
  );
}