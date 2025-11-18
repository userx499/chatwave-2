import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';

export default function ModerationTools({ darkMode }) {
  const [streams, setStreams] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [blockId, setBlockId] = useState('');

  useEffect(() => {
    const ref = collection(db, 'livestreams');
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setStreams(data);
    });
    return () => unsub();
  }, []);

  const loadMessages = async (streamId) => {
    const ref = collection(db, 'livestreams', streamId, 'chat');
    const snap = await getDocs(ref);
    const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setMessages(data.sort((a, b) => a.timestamp?.seconds - b.timestamp?.seconds));
  };

  const toggleMute = async () => {
    const ref = doc(db, 'livestreams', selected.id);
    await updateDoc(ref, { chatMuted: !selected.chatMuted });
  };

  const blockUser = async () => {
    if (!blockId.trim()) return;
    const ref = doc(db, 'livestreams', selected.id);
    const updated = selected.blockedUsers?.includes(blockId)
      ? selected.blockedUsers.filter((id) => id !== blockId)
      : [...(selected.blockedUsers || []), blockId];
    await updateDoc(ref, { blockedUsers: updated });
    setBlockId('');
  };

  const pinMessage = async (msg) => {
    const ref = doc(db, 'livestreams', selected.id);
    await updateDoc(ref, { pinnedMessage: msg.text });
  };

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#fff',
  };

  return (
    <div style={{ background: palette.bg, color: palette.text }}>
      <h3>🔒 Moderation Tools</h3>

      <div style={{ marginBottom: 20 }}>
        <label>Select a stream:</label>
        <select
          onChange={(e) => {
            const stream = streams.find((s) => s.id === e.target.value);
            if (stream) {
              setSelected(stream);
              loadMessages(stream.id);
            }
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
          <p>🔕 Chat Muted: {selected.chatMuted ? 'Yes' : 'No'}</p>
          <button onClick={toggleMute} style={{ marginBottom: 12 }}>
            {selected.chatMuted ? 'Unmute Chat' : 'Mute Chat'}
          </button>

          <div style={{ marginBottom: 12 }}>
            <input
              type="text"
              value={blockId}
              onChange={(e) => setBlockId(e.target.value)}
              placeholder="User ID to block"
              style={{ padding: 6, marginRight: 8 }}
            />
            <button onClick={blockUser}>🚫 Block/Unblock</button>
          </div>

          <h5>📌 Pin a Message</h5>
          {messages.map((msg) => (
            <div key={msg.id} style={{ marginBottom: 8 }}>
              <div>
                <strong>{msg.sender}</strong>: {msg.text}
              </div>
              <button onClick={() => pinMessage(msg)} style={{ fontSize: 12 }}>
                📌 Pin
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}