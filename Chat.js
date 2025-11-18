import React, { useEffect, useState, useRef } from 'react';
import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db, auth } from '../firebase';

export default function Chat({ streamId, darkMode }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    const ref = collection(db, 'livestreams', streamId, 'chat');
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(data.sort((a, b) => a.timestamp?.seconds - b.timestamp?.seconds));
    });
    return () => unsub();
  }, [streamId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const user = auth.currentUser;
    if (!user || !input.trim()) return;

    await addDoc(collection(db, 'livestreams', streamId, 'chat'), {
      text: input,
      sender: user.displayName || user.email || 'Anonymous',
      avatar: user.photoURL || '',
      isPremium: true, // Replace with actual user check if needed
      timestamp: serverTimestamp(),
      reactions: {},
    });
    setInput('');
  };

  const reactToMessage = async (msgId, emoji) => {
    const ref = doc(db, 'livestreams', streamId, 'chat', msgId);
    await updateDoc(ref, {
      [`reactions.${emoji}`]: increment(1),
    });
  };

  const emojis = ['❤️', '😂', '🔥', '👏', '😮'];

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#fff',
    muted: darkMode ? '#94a3b8' : '#64748b',
  };

  return (
    <div style={{ marginTop: 40 }}>
      <h3 style={{ color: palette.text, marginBottom: 12 }}>💬 Live Chat</h3>

      <div
        style={{
          maxHeight: 300,
          overflowY: 'auto',
          background: palette.surface,
          padding: 12,
          borderRadius: 10,
          marginBottom: 16,
        }}
      >
        {messages.map((msg) => (
          <div key={msg.id} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {msg.avatar && (
                <img
                  src={msg.avatar}
                  alt="avatar"
                  style={{ width: 28, height: 28, borderRadius: '50%' }}
                />
              )}
              <div style={{ fontWeight: 600, color: palette.text }}>
                {msg.sender}
                {msg.isPremium && <span style={{ color: '#f59e0b', marginLeft: 6 }}>💎</span>}
              </div>
              <div style={{ fontSize: 12, color: palette.muted }}>
                {msg.timestamp?.toDate().toLocaleTimeString()}
              </div>
            </div>
            <div style={{ color: palette.text, marginTop: 4 }}>{msg.text}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              {emojis.map((e) => (
                <button
                  key={e}
                  onClick={() => reactToMessage(msg.id, e)}
                  style={{
                    fontSize: 16,
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: 'none',
                    background: palette.bg,
                    color: palette.text,
                    cursor: 'pointer',
                  }}
                >
                  {e} {msg.reactions?.[e] || 0}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: palette.surface,
            color: palette.text,
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            border: 'none',
            background: '#0ea5a5',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}