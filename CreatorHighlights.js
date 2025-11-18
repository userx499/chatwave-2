import React from 'react';

export default function CreatorHighlights({ darkMode }) {
  const creators = [
    { name: 'Anthony Carter', photo: '/anthony.jpg', badge: '🔥 Trending' },
    { name: 'Lena Zhou', photo: '/lena.jpg', badge: '⭐ Verified' },
  ];

  return (
    <div style={{
      background: darkMode ? '#1e293b' : '#fff',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    }}>
      <h3 style={{ fontSize: 16, marginBottom: 12 }}>Creator Highlights</h3>
      <div style={{ display: 'flex', gap: 16 }}>
        {creators.map((creator, index) => (
          <div key={index} style={{ textAlign: 'center' }}>
            <div style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              overflow: 'hidden',
              marginBottom: 6,
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
            }}>
              <img
                src={creator.photo}
                alt={creator.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{creator.name}</div>
            <div style={{ fontSize: 12, color: '#0ea5a5' }}>{creator.badge}</div>
          </div>
        ))}
      </div>
    </div>
  );
}