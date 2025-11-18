import React, { useEffect, useState, useContext } from 'react';
import { db, auth } from '../firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { ThemeContext } from '../ThemeContext';

export default function Discover() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [myInterests, setMyInterests] = useState([]);
  const [selectedInterest, setSelectedInterest] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  const user = auth.currentUser;
  const navigate = useNavigate();
  const { darkMode } = useContext(ThemeContext);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('username'));
    const unsub = onSnapshot(q, snap => {
      const results = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const me = results.find(u => u.uid === user.uid);
      if (me) setMyInterests(me.interests || []);
      const others = results.filter(u => u.uid !== user.uid);
      setUsers(others);
    });
    return () => unsub();
  }, []);

  const getMatchScore = (otherInterests) => {
    return myInterests.filter(i => otherInterests?.includes(i)).length;
  };

  const getSharedInterests = (otherInterests) => {
    return myInterests.filter(i => otherInterests?.includes(i));
  };

  const startChat = (targetUid) => {
    navigate(`/chat/${targetUid}`);
  };

  const filtered = users.filter(u => {
    const matchesSearch = u.username.toLowerCase().includes(search.toLowerCase());
    const matchesInterest = selectedInterest ? u.interests?.includes(selectedInterest) : true;
    const matchesLocation = selectedLocation ? u.location === selectedLocation : true;
    return matchesSearch && matchesInterest && matchesLocation;
  });

  const sorted = [...filtered].sort((a, b) => getMatchScore(b.interests) - getMatchScore(a.interests));

  return (
    <div style={{ ...pageStyle, background: darkMode ? '#0f172a' : '#f9fafb', color: darkMode ? '#e6edf3' : '#111827' }}>
      <h2>🌐 Discover Friends</h2>

      <input
        type="text"
        placeholder="Search by name or interest..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={inputStyle}
      />

      <div style={filterBarStyle}>
        <select value={selectedInterest} onChange={(e) => setSelectedInterest(e.target.value)} style={selectStyle}>
          <option value="">All Interests</option>
          <option value="AI">AI</option>
          <option value="Photography">Photography</option>
          <option value="Gaming">Gaming</option>
          <option value="Music">Music</option>
        </select>

        <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} style={selectStyle}>
          <option value="">All Locations</option>
          <option value="Lusaka">Lusaka</option>
          <option value="Kitwe">Kitwe</option>
          <option value="Ndola">Ndola</option>
        </select>
      </div>

      <div style={gridStyle}>
        {sorted.map(u => {
          const shared = getSharedInterests(u.interests);
          const score = getMatchScore(u.interests);
          return (
            <div key={u.uid} style={{ ...cardStyle, background: darkMode ? '#1e293b' : '#fff' }}>
              <div style={{ position: 'relative' }}>
                <img src={u.avatarUrl || 'https://via.placeholder.com/80'} alt="Avatar" style={avatarStyle} />
                {u.isOnline && (
                  <span style={onlineDotStyle} title="Online" />
                )}
              </div>
              <h4>{u.username}</h4>
              <p>{u.bio}</p>
              <small>{u.location || 'Location unknown'}</small>
              {shared.length > 0 && (
                <p style={sharedStyle}>Shared interests: {shared.join(', ')}</p>
              )}
              {score > 0 && (
                <div style={matchBadgeStyle}>Match Score: {score}</div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                <button onClick={() => startChat(u.uid)} style={buttonStyle}>
                  💬 Message
                </button>
                <button style={friendButtonStyle}>
                  ➕ Add Friend
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Styles
const pageStyle = { padding: '24px', minHeight: '100vh' };
const inputStyle = {
  padding: '10px',
  width: '100%',
  maxWidth: '400px',
  marginBottom: '20px',
  borderRadius: '6px',
  border: '1px solid #ccc'
};
const filterBarStyle = {
  display: 'flex',
  gap: '12px',
  marginBottom: '20px',
  flexWrap: 'wrap',
  alignItems: 'center'
};
const selectStyle = {
  padding: '8px',
  borderRadius: '6px',
  border: '1px solid #ccc',
  background: '#fff',
  fontSize: '14px'
};
const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '20px'
};
const cardStyle = {
  padding: '16px',
  borderRadius: '10px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
  textAlign: 'center',
  position: 'relative'
};
const avatarStyle = {
  width: '80px',
  height: '80px',
  borderRadius: '50%',
  objectFit: 'cover',
  marginBottom: '10px'
};
const onlineDotStyle = {
  position: 'absolute',
  bottom: 10,
  right: 10,
  width: 12,
  height: 12,
  backgroundColor: '#22c55e',
  borderRadius: '50%',
  border: '2px solid white'
};
const sharedStyle = {
  fontSize: '13px',
  color: '#0ea5a5',
  margin: '8px 0'
};
const matchBadgeStyle = {
  fontSize: '12px',
  background: '#facc15',
  color: '#111',
  padding: '4px 8px',
  borderRadius: '6px',
  fontWeight: 600,
  marginTop: 4
};
const buttonStyle = {
  padding: '8px 12px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};
const friendButtonStyle = {
  padding: '8px 12px',
  background: '#4f46e5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};