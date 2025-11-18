import React from 'react';
import Downloads from './Downloads';

/**
 * Notes Component
 * - Self-contained Notes view with embedded Downloads
 * - Props:
 *    - darkMode: boolean
 *    - showDownloads?: boolean (default true)
 */
export default function Notes({ darkMode = false, showDownloads = true }) {
  const palette = {
    bg: darkMode ? '#000' : '#fff',
    surface: darkMode ? '#071022' : '#f8fafc',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    muted: darkMode ? '#94a3b8' : '#64748b',
  };

  return (
    <div style={{ background: palette.bg, minHeight: '100vh', padding: 20, color: palette.text }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ marginTop: 0 }}>📝 Notes</h1>

        <section style={{
          background: palette.surface,
          padding: 16,
          borderRadius: 10,
          marginBottom: 20,
        }}>
          <h3 style={{ marginTop: 0 }}>Scene Notes</h3>
          <p style={{ margin: 0, color: palette.muted }}>
            Use this space to jot down timestamped reactions, scene ideas, or personal drafts.
          </p>
          {/* You can replace this with your actual note editor or input */}
          <textarea
            rows={6}
            placeholder="Type your notes here..."
            style={{
              width: '100%',
              marginTop: 12,
              padding: 12,
              borderRadius: 8,
              border: '1px solid #334155',
              background: darkMode ? '#1e293b' : '#fff',
              color: palette.text,
              resize: 'vertical',
              fontSize: 14,
            }}
          />
        </section>

        {showDownloads && (
          <section style={{ marginTop: 16 }}>
            <Downloads darkMode={darkMode} showHeader={true} />
          </section>
        )}
      </div>
    </div>
  );
}