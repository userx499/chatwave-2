import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  doc,
  getDoc,
} from 'firebase/firestore';

export default function AnalyticsPanel({ darkMode }) {
  const [streams, setStreams] = useState([]);
  const [selected, setSelected] = useState(null);
  const [reactions, setReactions] = useState([]);
  const [peakViewers, setPeakViewers] = useState(0);
  const [retention, setRetention] = useState(0);

  useEffect(() => {
    const ref = query(collection(db, 'livestreams'), where('status', '==', 'ended'));
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setStreams(data);
    });
    return () => unsub();
  }, []);

  const loadAnalytics = async (stream) => {
    setSelected(stream);
    setPeakViewers(stream.viewerCount || 0);

    const reactionsSnap = await getDocs(collection(db, 'livestreams', stream.id, 'reactions'));
    const emojiData = reactionsSnap.docs.map((doc) => doc.data());
    setReactions(emojiData);

    const viewersSnap = await getDocs(collection(db, 'livestreams', stream.id, 'viewers'));
    const joinTimes = viewersSnap.docs.map((doc) => doc.data().joinedAt?.seconds || 0);
    const duration = (stream.endTime?.seconds || 0) - (stream.startTime?.seconds || 0);
    const avgWatch = joinTimes.length
      ? Math.round(joinTimes.reduce((a, b) => a + (duration - b), 0) / joinTimes.length)
      : 0;
    setRetention(avgWatch);
  };

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#fff',
  };

  return (
    <div style={{ background: palette.bg, color: palette.text }}>
      <h3>📊 Stream Analytics</h3>

      <div style={{ marginBottom: 20 }}>
        <label>Select a stream:</label>
        <select
          onChange={(e) => {
            const stream = streams.find((s) => s.id === e.target.value);
            if (stream) loadAnalytics(stream);
          }}
          style={{ marginLeft: 10, padding: 6 }}
        >
          <option value="">-- Choose --</option>
          {streams.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div style={{ background: palette.surface, padding: 16, borderRadius: 12 }}>
          <h4>{selected.title}</h4>
          <p>👥 Peak Viewers: {peakViewers}</p>
          <p>⏱️ Avg Retention: {retention}s</p>

          <h5 style={{ marginTop: 16 }}>🔥 Emoji Reactions</h5>
          {reactions.map((r) => (
            <div key={r.emoji} style={{ fontSize: 18 }}>
              {r.emoji} {r.count}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}