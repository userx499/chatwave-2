import React from 'react';

const types = ['all', 'video', 'photo', 'text'];

export default function ExploreFilterBar({ selectedType, setSelectedType }) {
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
      {types.map(type => (
        <button
          key={type}
          onClick={() => setSelectedType(type)}
          style={{
            background: selectedType === type ? '#0ea5a5' : '#1e293b',
            color: '#fff',
            padding: '6px 12px',
            borderRadius: '999px',
            border: 'none',
            fontSize: '14px',
            cursor: 'pointer',
            textTransform: 'capitalize'
          }}
        >
          {type}
        </button>
      ))}
    </div>
  );
}