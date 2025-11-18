import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  startAfter,
} from 'firebase/firestore';
import { ClipLoader } from 'react-spinners';
import PostCard from './PostCard';
import UploadModal from './UploadModal';
import ShareModal from './ShareModal'; // ✅ NEW

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [shareTarget, setShareTarget] = useState(null); // ✅ NEW
  const navigate = useNavigate();
  const observer = useRef();

  const fetchPosts = async (initial = false) => {
    const postQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc'),
      ...(lastDoc && !initial ? [startAfter(lastDoc)] : []),
      limit(5)
    );

    const snapshot = await getDocs(postQuery);
    const newPosts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    if (initial) {
      setPosts(newPosts);
    } else {
      setPosts(prev => [...prev, ...newPosts]);
    }

    if (snapshot.docs.length < 5) {
      setHasMore(false);
    }

    setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
    setLoading(false);
    setLoadingMore(false);
  };

  useEffect(() => {
    fetchPosts(true);
  }, []);

  const lastPostRef = useCallback(
    node => {
      if (loadingMore || loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          setLoadingMore(true);
          fetchPosts();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loadingMore, loading, hasMore]
  );

  const handleShare = (post) => setShareTarget(post); // ✅ NEW

  return (
    <div>
      {/* Tab Navigation */}
      <div style={tabBarStyle}>
        <button style={tabStyle} onClick={() => navigate('/feed')}>🏠 Home</button>
        <button style={tabStyle} onClick={() => navigate('/videos')}>🎥 Video</button>
        <button style={tabStyle} onClick={() => navigate('/explore')}>🔍 Explore</button>
        <button style={tabStyle} onClick={() => navigate('/messages')}>💬 Messages</button>
      </div>

      <h2 style={headerStyle}>Feed</h2>

      {/* Upload Button */}
      <button style={uploadButtonStyle} onClick={() => setShowUpload(true)}>
        ➕ Upload to Feed
      </button>

      {/* Upload Modal */}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}

      {/* Post List */}
      {posts.map((post, index) => {
        const isLast = index === posts.length - 1;
        return (
          <div key={post.id} ref={isLast ? lastPostRef : null}>
            <PostCard post={post} onShare={() => handleShare(post)} /> {/* ✅ NEW */}
          </div>
        );
      })}

      {(loading || loadingMore) && (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <ClipLoader color="#4a90e2" size={30} />
        </div>
      )}

      {!hasMore && !loading && (
        <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>
          You’ve reached the end of the feed.
        </p>
      )}

      {/* 🔗 Share Modal */}
      {shareTarget && (
        <ShareModal
          post={shareTarget}
          onClose={() => setShareTarget(null)}
        />
      )}
    </div>
  );
}

// Styles
const tabBarStyle = {
  display: 'flex',
  justifyContent: 'space-around',
  padding: '10px 0',
  borderBottom: '1px solid #ddd',
  marginBottom: '20px',
  backgroundColor: '#f9f9f9',
};

const tabStyle = {
  background: 'none',
  border: 'none',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  color: '#4CAF50',
};

const headerStyle = {
  marginBottom: '20px',
  fontSize: '24px',
  color: '#333',
  textAlign: 'center',
};

const uploadButtonStyle = {
  background: '#0ea5e9',
  color: 'white',
  border: 'none',
  padding: '10px 16px',
  borderRadius: '10px',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  margin: '0 20px 20px',
};