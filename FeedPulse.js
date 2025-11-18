import React from 'react';

export default function FeedPulse({ darkMode, stats }) {
  return (
    <div style={{
      background: darkMode ? '#1e293b' : '#fff',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    }}>
      <h3 style={{ fontSize: 16, marginBottom: 8 }}>This week’s pulse</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        <li>🔥 <strong>{stats.reactions}</strong> reactions sparked</li>
        <li>📈 <strong>{stats.engagementRate}%</strong> engagement rate</li>
        <li>👥 <strong>{stats.followers}</strong> new followers</li>
      </ul>
    </div>
  );
}