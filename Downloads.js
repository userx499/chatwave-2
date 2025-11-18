// src/components/Downloads.jsx
import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

/**
 * Downloads component
 * Props:
 *  - darkMode: boolean
 *  - showHeader?: boolean  (default true) — use when embedding in other layouts
 */
export default function Downloads({ darkMode = false, showHeader = true }) {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate('/login');
        return;
      }
      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (!mounted) return;
        if (snap.exists()) {
          const data = snap.data();
          setDownloads(data.downloads || []);
        } else {
          setDownloads([]);
        }
      } catch (err) {
        console.error('Failed to load downloads:', err);
        if (mounted) setDownloads([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [navigate]);

  const removeDownload = async (item) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const ref = doc(db, 'users', user.uid);
      await updateDoc(ref, {
        downloads: arrayRemove(item),
      });
      setDownloads((prev) => prev.filter((d) => !(d.id === item.id && d.addedAt === item.addedAt)));
    } catch (err) {
      console.error('Failed to remove download:', err);
    }
  };

  const palette = {
    bg: darkMode ? '#000' : '#fff',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    muted: darkMode ? '#94a3b8' : '#64748b',
    surface: darkMode ? '#071022' : '#f8fafc',
  };

  if (loading) return <div style={{ padding: 28, color: palette.text }}>Loading downloads...</div>;

  return (
    <div style={{ background: palette.bg, color: palette.text }}>
      {showHeader && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Downloads</h2>
        </div>
      )}

      {downloads.length === 0 ? (
        <div style={{ marginTop: 28, color: palette.muted }}>No downloads yet.</div>
      ) : (
        <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
          {downloads.map((d) => (
            <div
              key={`${d.id}-${d.addedAt}`}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                background: palette.surface,
                padding: 12,
                borderRadius: 10,
              }}
            >
              <img
                src={d.poster || '/placeholder-poster.png'}
                alt={d.title}
                style={{ width: 84, height: 120, objectFit: 'cover', borderRadius: 6 }}
              />

              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{d.title}</div>
                <div style={{ fontSize: 13, color: palette.muted, marginTop: 6 }}>
                  Status: {d.status || 'queued'}
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => navigate(`/movie/${d.id}`)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      background: '#0ea5a5',
                      color: '#fff',
                    }}
                  >
                    Open
                  </button>

                  <button
                    onClick={() => removeDownload(d)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      background: '#ef4444',
                      color: '#fff',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div style={{ fontSize: 12, color: palette.muted, minWidth: 120, textAlign: 'right' }}>
                {d.addedAt ? new Date(d.addedAt).toLocaleString() : '—'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}