import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthorPostViewer({ post, darkMode }) {
  const navigate = useNavigate();

  const palette = {
    text: darkMode ? '#e2e8f0' : '#0f172a',
    subtext: darkMode ? '#94a3b8' : '#475569',
    border: darkMode ? '#334155' : '#e2e8f0',
    bg: darkMode ? '#0b1120' : '#f9fafb',
    hover: darkMode ? '#1e293b' : '#f3f4f6',
    ring: {
      original: '#0ea5a5',
      robot: '#16a34a',
      chipmunk: '#ec4899',
      deep: '#1e293b',
    },
  };

  const tone = post.tone || 'original';
  const ringColor = palette.ring[tone] || palette.ring.original;

  const handleClick = () => {
    if (post.uid) {
      navigate(`/profile/${post.uid}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        background: palette.bg,
        borderRadius: 12,
        border: `1px solid ${palette.border}`,
        boxShadow: darkMode
          ? '0 2px 6px rgba(0,0,0,0.5)'
          : '0 2px 6px rgba(0,0,0,0.1)',
        cursor: post.uid ? 'pointer' : 'default',
        transition: 'background 0.3s ease',
      }}
      onMouseEnter={(e) => {
        if (post.uid) e.currentTarget.style.background = palette.hover;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = palette.bg;
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          padding: 2,
          background: ringColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {post.avatarUrl ? (
          <img
            src={post.avatarUrl}
            alt="avatar"
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              background: '#cbd5e1',
            }}
          />
        )}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: palette.text }}>
          {post.username || 'Anonymous'}
        </div>
        <div style={{ fontSize: 13, color: palette.subtext }}>
          {post.toneEmoji || '💬'} {post.toneLabel || 'Original Tone'}
        </div>
      </div>
    </div>
  );
}