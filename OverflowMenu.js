// src/components/OverflowMenu.jsx
import React, { useState, useRef, useEffect } from 'react';
import OverflowIcon from './OverflowIcon';

export default function OverflowMenu({ onAddToWatchlist, onShare, onReport }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuStyle = {
    position: 'absolute',
    top: 36,
    right: 0,
    background: '#0f172a',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    padding: '6px 0',
    minWidth: 160,
    zIndex: 1000,
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
  };

  const itemStyle = {
    padding: '8px 14px',
    fontSize: 14,
    color: '#e2e8f0',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    whiteSpace: 'nowrap',
  };

  const hoverStyle = {
    background: 'rgba(255,255,255,0.05)',
  };

  const actions = [
    { label: 'Add to Watchlist', icon: '❤️', onClick: onAddToWatchlist },
    { label: 'Share', icon: '🔗', onClick: onShare },
    { label: 'Report', icon: '🚩', onClick: onReport },
  ];

  return (
    <div style={{ position: 'relative' }} ref={menuRef}>
      <OverflowIcon onClick={() => setOpen((o) => !o)} />

      {open && (
        <div style={menuStyle}>
          {actions.map((action) => (
            <div
              key={action.label}
              style={itemStyle}
              onClick={() => {
                action.onClick();
                setOpen(false);
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = hoverStyle.background)}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <span>{action.icon}</span>
              <span>{action.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}