import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { collection, query, orderBy, limit, startAfter, getDocs } from 'firebase/firestore';
import ClipLoader from 'react-spinners/ClipLoader';

import { db } from '../firebase'; // adjust path if needed
import ExploreFilterBar from './ExploreFilterBar';
import ShareModalLauncher from './ShareModalLauncher';
import LikeButton from './LikeButton';
import CommentSection from './CommentSection';
import OverflowMenu from './OverflowMenu';

const pageStyle = { padding: '24px', minHeight: '100vh' };
const inputStyle = {
  padding: '10px',
  width: '100%',
  maxWidth: '560px',
  marginBottom: '20px',
  borderRadius: '8px',
  border: '1px solid #ccc'
};
const filterBarStyle = {
  display: 'flex',
  gap: '12px',
  marginBottom: '20px',
  flexWrap: 'wrap',
  alignItems: 'center'
};
const gridStyle = (darkMode) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: '8px',
  alignItems: 'start'
});
const tileStyle = {
  position: 'relative',
  borderRadius: '10px',
  overflow: 'hidden',
  background: 'transparent'
};
const mediaWrapperStyle = { position: 'relative', width: '100%' };
const mediaSquareStyle = {
  width: '100%',
  height: 0,
  paddingBottom: '100%',
  objectFit: 'cover',
  display: 'block'
};
const overlayTopRight = { position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6, zIndex: 5 };
const captionStyle = (darkMode) => ({
  padding: '8px 6px',
  fontSize: 13,
  color: darkMode ? '#e6edf3' : '#111827',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
});
const actionRowCompact = {
  display: 'flex',
  gap: 8,
  padding: '6px',
  alignItems: 'center',
  justifyContent: 'flex-start'
};
const menuStyle = {
  position: 'absolute',
  top: 36,
  right: 8,
  border: '1px solid rgba(0,0,0,0.08)',
  borderRadius: 8,
  boxShadow: '0 8px 24px rgba(2,6,23,0.2)',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  minWidth: '140px',
  overflow: 'hidden'
};
const menuItemStyle = {
  padding: '10px 12px',
  background: 'transparent',
  border: 'none',
  textAlign: 'left',
  cursor: 'pointer'
};

export default function Explore({ userInterests = [], darkMode = true }) {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedTag, setSelectedTag] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [followingMap, setFollowingMap] = useState({});
  const observerRef = useRef(null);
  const lastVisibleRef = useRef(null);

  const fetchMorePosts = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    try {
      const postsRef = collection(db, 'posts');
      let q = query(postsRef, orderBy('createdAt', 'desc'), limit(12));
      if (lastVisibleRef.current) {
        q = query(postsRef, orderBy('createdAt', 'desc'), startAfter(lastVisibleRef.current), limit(12));
      }

      const snapshot = await getDocs(q);
      const newPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (newPosts.length > 0) {
        lastVisibleRef.current = snapshot.docs[snapshot.docs.length - 1];
        setPosts(prev => [...prev, ...newPosts]);
        setHasMore(newPosts.length === 12);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
      setHasMore(false);
    }

    setLoading(false);
  }, [loading, hasMore]);

  useEffect(() => {
    if (!observerRef.current) return;
    const el = observerRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) fetchMorePosts();
        });
      },
      { root: null, rootMargin: '200px', threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [fetchMorePosts]);

  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        const matchesType = selectedType === 'all' ? true : post.type === selectedType;
        const matchesTag = selectedTag ? (post.tags || []).includes(selectedTag) || post.tone === selectedTag : true;
        const q = search.trim().toLowerCase();
        const matchesSearch =
          q === ''
            ? true
            : (post.title || '').toLowerCase().includes(q) ||
              (post.content || '').toLowerCase().includes(q) ||
              (post.tags || []).join(' ').toLowerCase().includes(q);
        return matchesType && matchesTag && matchesSearch;
      })
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  }, [posts, selectedType, selectedTag, search]);

  const handleLike = (postId) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: (p.likes || 0) + 1 } : p)));
  };

  const handleCommentOpen = (postId) => {
    console.log('open comments for', postId);
  };

  const handleShare = (post) => {
    console.log('share', post);
  };

  const handleFollowToggle = (uid) => {
    setFollowingMap((prev) => ({ ...prev, [uid]: !prev[uid] }));
  };

  const handleView = (postId) => console.log('view post', postId);
  const handleSave = (postId) => console.log('save post', postId);
  const handleReport = (postId) => console.log('report post', postId);

  useEffect(() => {
    const onDocClick = () => setOpenMenuId(null);
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  return (
    <div style={{ ...pageStyle, background: darkMode ? '#0f172a' : '#f9fafb', color: darkMode ? '#e6edf3' : '#111827' }}>
      <h2 style={{ marginBottom: 16 }}>🔍 Explore</h2>

      <input
        type="text"
        placeholder="Search posts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={inputStyle}
      />

      <div style={filterBarStyle}>
        <ExploreFilterBar selectedType={selectedType} setSelectedType={setSelectedType} />
      </div>

      {userInterests.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <strong>Your Interests:</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {userInterests.map((interest, i) => (
              <button
                key={i}
                onClick={() => setSelectedTag(interest)}
                style={{
                  background: selectedTag === interest ? '#0ea5a5' : '#2563eb',
                  color: '#fff',
                  padding: '6px 10px',
                  borderRadius: 999,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 13
                }}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedTag && (
        <div style={{ marginBottom: 16 }}>
          <strong>Filtering by:</strong>{' '}
          <span style={{ background: '#2563eb', color: '#fff', padding: '6px 10px', borderRadius: 999 }}>{selectedTag}</span>
          <button
            onClick={() => setSelectedTag('')}
            style={{ marginLeft: 12, padding: '4px 8px', fontSize: '12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Clear
          </button>
        </div>
      )}

      {loading && posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <ClipLoader color={darkMode ? '#e6edf3' : '#4a90e2'} size={40} />
        </div>
      ) : filteredPosts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        <div style={gridStyle(darkMode)}>
          {filteredPosts.map((post) => {
            if (!post) return null; // defensive
            return (
              <div key={post.id} style={tileStyle}>
                {/* Media tile */}
                <div style={mediaWrapperStyle}>
                  {post.type === 'video' ? (
                    <video src={post.mediaUrl} muted playsInline preload="metadata" style={mediaSquareStyle} />
                  ) : (
                    <img src={post.mediaUrl || post.cover || ''} alt={post.title || ''} style={mediaSquareStyle} />
                  )}

                  {/* Bell + Overflow overlay */}
                  <div style={overlayTopRight}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFollowToggle(post.uid);
                      }}
                      style={{ background: 'rgba(0,0,0,0.45)', border: 'none', padding: 6, borderRadius: 8, color: '#fff', cursor: 'pointer' }}
                      aria-label="Follow"
                      title={followingMap[post.uid] ? 'Unfollow' : 'Follow'}
                    >
                      {followingMap[post.uid] ? '🔔' : '🔔'}
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === post.id ? null : post.id);
                      }}
                      style={{ background: 'rgba(0,0,0,0.45)', border: 'none', padding: 6, borderRadius: 8, color: '#fff', cursor: 'pointer' }}
                      aria-label="More"
                    >
                      ⋮
                    </button>
                  </div>

                  {/* Tone badge (optional) */}
                  {post.tone && (
                    <div style={{ position: 'absolute', left: 8, bottom: 8, zIndex: 4 }}>
                      <span style={{ background: '#0ea5a5', color: '#fff', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>
                        {post.toneEmoji || ''} {post.toneLabel || post.tone}
                      </span>
                    </div>
                  )}
                </div>

                {/* Compact caption */}
                <div style={captionStyle(darkMode)}>{post.title || post.content || ''}</div>

                {/* Compact actions */}
                <div style={actionRowCompact}>
                  <LikeButton postId={post.id} currentLikes={post.likes ?? 0} onLike={() => handleLike(post.id)} />
                  <button onClick={() => handleCommentOpen(post.id)} style={{ background: 'transparent', border: 'none', color: darkMode ? '#e6edf3' : '#111827', cursor: 'pointer' }}>
                    💬 {post.comments || 0}
                  </button>
                  <ShareModalLauncher post={post} onShare={() => handleShare(post)} />
                </div>

                {/* Inline overflow menu */}
                {openMenuId === post.id && (
                  <div style={{ ...menuStyle, right: 8, top: 36 }} onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => handleView(post.id)} style={menuItemStyle}>
                      🔍 View
                    </button>
                    <button onClick={() => handleSave(post.id)} style={menuItemStyle}>
                      💾 Save
                    </button>
                    <button
                      onClick={() => {
                        handleShare(post);
                      }}
                      style={menuItemStyle}
                    >
                      🔗 Share
                    </button>
                    <button onClick={() => handleReport(post.id)} style={menuItemStyle}>
                      🚩 Report
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* sentinel for infinite scroll */}
      {hasMore && <div ref={observerRef} style={{ height: 1 }} />}
      {loading && posts.length > 0 && (
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <ClipLoader color={darkMode ? '#e6edf3' : '#4a90e2'} size={24} />
        </div>
      )}
    </div>
  );
}