import React, { useEffect, useState, useRef } from 'react';
import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  addDoc,
  where,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import ViewPost from './ViewPost';
import AuthorPostViewer from './AuthorPostViewer'; // new component
import { db } from '../firebase';

export default function PostFeed({ darkMode }) {
  const [posts, setPosts] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [burstEmoji, setBurstEmoji] = useState(null);
  const [authorPosts, setAuthorPosts] = useState([]);
  const [showAuthorViewer, setShowAuthorViewer] = useState(false);
  const loaderRef = useRef();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  const fetchPosts = async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    let q = query(collection(db, 'posts'), orderBy('timestamp', 'desc'), limit(25));
    if (lastDoc) q = query(q, startAfter(lastDoc));

    const snap = await getDocs(q);
    const newPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setPosts(prev => [...prev, ...newPosts]);
    setLastDoc(snap.docs[snap.docs.length - 1]);
    setHasMore(snap.docs.length === 25);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) fetchPosts();
    }, { threshold: 1 });

    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loaderRef.current]);

  const isOld = (timestamp) => {
    const daysOld = (Date.now() - timestamp.toMillis()) / (1000 * 60 * 60 * 24);
    return daysOld > 7;
  };

  const isEngaged = (post) =>
    post.engagedBy?.includes(currentUser?.uid) || false;

  const handleReact = async (postId, emoji) => {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      reactions: { [currentUser.uid]: emoji },
      engagedBy: arrayUnion(currentUser.uid),
    });
    setBurstEmoji(emoji);
    setTimeout(() => setBurstEmoji(null), 1000);
  };

  const handleShare = async (post) => {
    await updateDoc(doc(db, 'posts', post.id), {
      engagedBy: arrayUnion(currentUser.uid),
    });

    await addDoc(collection(db, 'posts'), {
      uid: currentUser.uid,
      content: `Shared: ${post.content}`,
      emoji: post.emoji,
      images: post.images || [],
      videoUrl: post.videoUrl || '',
      timestamp: new Date(),
      tag: post.tag || 'shared',
      engagedBy: [currentUser.uid],
    });
  };

  const handleSwipeRight = async (post) => {
    const q = query(collection(db, 'posts'), where('uid', '==', post.uid));
    const snap = await getDocs(q);
    const authorPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const sorted = authorPosts.sort((a, b) => {
      const aViews = a.views?.length || 0;
      const bViews = b.views?.length || 0;
      const aReacts = Object.keys(a.reactions || {}).length;
      const bReacts = Object.keys(b.reactions || {}).length;
      return (bViews + bReacts) - (aViews + aReacts);
    });

    setAuthorPosts(sorted);
    setShowAuthorViewer(true);
  };

  const visiblePosts = posts.filter(
    (post) => !isOld(post.timestamp) || isEngaged(post)
  );

  return (
    <div style={{ marginTop: 40, position: 'relative' }}>
      {visiblePosts.map(post => {
        const toneColors = {
          playful: '#f472b6',
          reflective: '#60a5fa',
          bold: '#facc15',
          celebratory: '#34d399',
        };
        const toneColor = toneColors[post.tone] || '#0ea5a5';

        return (
          <div key={post.id} style={{
            marginBottom: 32,
            borderLeft: `4px solid ${toneColor}`,
            paddingLeft: 12,
            position: 'relative',
          }}>
            <ViewPost
              post={post}
              darkMode={darkMode}
              onReact={(emoji) => handleReact(post.id, emoji)}
              onShare={() => handleShare(post)}
              onSwipeRight={() => handleSwipeRight(post)}
            />
          </div>
        );
      })}

      <div ref={loaderRef} style={{ height: 40 }} />

      {loading && (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <div className="spinner" />
          <style>
            {`
              .spinner {
                width: 32px;
                height: 32px;
                border: 4px solid #ccc;
                border-top-color: ${darkMode ? '#0ea5a5' : '#22c55e'};
                border-radius: 50%;
                animation: spin 0.8s linear infinite;
                margin: 0 auto;
              }
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}
          </style>
        </div>
      )}

      {burstEmoji && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: 64,
          animation: 'pop 1s ease-out',
          pointerEvents: 'none',
          zIndex: 999,
        }}>
          {burstEmoji}
          <style>
            {`
              @keyframes pop {
                0% { transform: scale(0.5); opacity: 0; }
                50% { transform: scale(1.2); opacity: 1; }
                100% { transform: scale(1); opacity: 0; }
              }
            `}
          </style>
        </div>
      )}

      {showAuthorViewer && (
        <AuthorPostViewer
          posts={authorPosts}
          onClose={() => setShowAuthorViewer(false)}
        />
      )}
    </div>
  );
}