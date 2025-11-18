import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function CreateStream({ darkMode }) {
  const [title, setTitle] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const navigate = useNavigate();

  const handleCreate = async () => {
    const user = auth.currentUser;
    if (!user || !title || !streamUrl) return;

    const ref = collection(db, 'livestreams');
    const docRef = await addDoc(ref, {
      title,
      streamUrl,
      thumbnail,
      description,
      status: startTime ? 'upcoming' : 'live',
      startTime: startTime ? Timestamp.fromDate(new Date(startTime)) : null,
      viewerCount: 0,
      hostId: user.uid,
      createdAt: serverTimestamp(),
    });

    navigate(`/live/${docRef.id}`);
  };

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
  };

  return (
    <div style={{ padding: 20, background: palette.bg, minHeight: '100vh', color: palette.text }}>
      <h2>🎥 Go Live</h2>

      <input type="text" placeholder="Stream title" value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
      <input type="text" placeholder="Stream URL" value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} style={inputStyle} />
      <input type="text" placeholder="Thumbnail URL" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} style={inputStyle} />
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inputStyle, height: 100 }} />
      <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={inputStyle} />

      <button onClick={handleCreate} style={buttonStyle}>🚀 Start Stream</button>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: 10,
  marginBottom: 12,
  borderRadius: 8,
  border: '1px solid #cbd5e1',
};

const buttonStyle = {
  padding: '10px 16px',
  borderRadius: 8,
  border: 'none',
  background: '#0ea5a5',
  color: '#fff',
  fontWeight: 600,
  cursor: 'pointer',
};