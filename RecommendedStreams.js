import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

export default function RecommendedStreams({ darkMode, interests }) {
  const [streams, setStreams] = useState([]);

  useEffect(() => {
    const ref = query(
      collection(db, 'livestreams'),
      where('tags', 'array-contains-any', interests),
      where('status', '==', 'live')
    );
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setStreams(data);
    });
    return () => unsub();
  }, [interests]);

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#fff',
  };

  return (
    <div style={{ padding: 20, background: palette.bg, color: palette.text }}>
      <h2>🧠 Recommended Streams</h2>
      {streams.map((stream) => (
        <div
          key={stream.id}
          style={{
            background: palette.surface,
            padding: 16,
            borderRadius: 12,
            marginBottom: 20,
          }}
        >
          <h3>{stream.title}</h3>
          <p>{stream.description}</p>
          <p>Tags: {stream.tags?.join(', ')}</p>
        </div>
      ))}
    </div>
  );
}