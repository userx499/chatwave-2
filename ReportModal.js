import React, { useEffect, useRef } from 'react';

export default function ReportModal({ open, onClose, onSubmit, movieTitle }) {
  const inputRef = useRef();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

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
        <h3 style={{ marginBottom: 12 }}>🚩 Report "{movieTitle}"</h3>
        <textarea
          ref={inputRef}
          rows={4}
          placeholder="Describe the issue..."
          style={{
            width: '100%',
            padding: 12,
            borderRadius: 8,
            border: '1px solid #334155',
            background: '#1e293b',
            color: '#e2e8f0',
            resize: 'none',
            fontSize: 14,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
          <button onClick={onClose} style={{
            background: 'transparent',
            border: '1px solid #64748b',
            borderRadius: 8,
            padding: '8px 16px',
            color: '#94a3b8',
            cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={() => {
            const reason = inputRef.current?.value.trim();
            if (reason) onSubmit(reason);
          }} style={{
            background: '#ef4444',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            color: '#fff',
            cursor: 'pointer',
          }}>Submit</button>
        </div>
      </div>
    </div>
  );
}