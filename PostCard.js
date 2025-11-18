import React, { useState, useRef, useEffect } from 'react';
import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import CommentSection from './Comment';
import './postcard.css';

export default function PostCard({ post, currentUserId, onShare }) {
  const [showComments, setShowComments] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showUnfollowConfirm, setShowUnfollowConfirm] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [showOverflow, setShowOverflow] = useState(false);
  const bellRef = useRef(null);
  const navigate = useNavigate();

  const playBell = () => {
    const audio = new Audio(`${process.env.PUBLIC_URL}/sounds/bell.mp3`);
    audio.play().catch((err) => {
      console.error('Bell sound failed to play:', err);
    });
    if (bellRef.current) {
      bellRef.current.classList.add('bell-animate');
      setTimeout(() => bellRef.current.classList.remove('bell-animate'), 600);
    }
  };

  useEffect(() => {
    const likesRef = collection(db, 'posts', post.id, 'likes');
    const unsubscribe = onSnapshot(likesRef, (snapshot) => {
      setLikeCount(snapshot.size);
      setLiked(snapshot.docs.some(doc => doc.id === currentUserId));
    });
    return () => unsubscribe();
  }, [post.id, currentUserId]);

  useEffect(() => {
    const checkFollow = async () => {
      if (!post?.creatorId || !currentUserId) return;
      const followerRef = doc(db, 'users', post.creatorId, 'followers', currentUserId);
      const snapshot = await getDoc(followerRef);
      setIsFollowing(snapshot.exists());
    };
    checkFollow();
  }, [post.creatorId, currentUserId]);

  const handleFollowClick = async () => {
    if (!isFollowing) {
      setIsFollowing(true);
      playBell();
      const followerRef = doc(db, 'users', post.creatorId, 'followers', currentUserId);
      await setDoc(followerRef, { followedAt: new Date() });
    } else {
      setShowUnfollowConfirm(true);
    }
  };

  const confirmUnfollow = async () => {
    setIsFollowing(false);
    setShowUnfollowConfirm(false);
    const followerRef = doc(db, 'users', post.creatorId, 'followers', currentUserId);
    await deleteDoc(followerRef);
  };

  const handleLike = async () => {
    const likeRef = doc(db, 'posts', post.id, 'likes', currentUserId);
    if (!liked) {
      await setDoc(likeRef, { likedAt: new Date() });
    } else {
      await deleteDoc(likeRef);
    }
  };

  const triggerBurst = () => {
    setShowBurst(true);
    setTimeout(() => setShowBurst(false), 600);
  };

  const handleDoubleTap = () => {
    if (!liked) handleLike();
    triggerBurst();
  };

  const goToProfile = () => {
    if (post.creatorId) {
      navigate(`/profile/${post.creatorId}`);
    }
  };

  const handleReport = () => {
    alert('Report modal coming soon!');
  };

  const handleSave = () => {
    alert('Post saved!');
  };

  return (
    <div className="post-card">
      {/* User Info */}
      <div className="post-header" onClick={goToProfile} style={{ cursor: 'pointer' }}>
        <img
          src={post.avatarUrl || '/default-avatar.png'}
          alt="avatar"
          className="avatar"
        />
        <span className="username">{post.username || 'Anonymous'}</span>
      </div>

      {/* Media + Reactions */}
      <div className="media-wrapper" onDoubleClick={handleDoubleTap}>
        {showBurst && <div className="heart-burst">❤️</div>}

        {/* Avatar + Username Overlay */}
        <div className="creator-overlay" onClick={goToProfile} style={{ cursor: 'pointer' }}>
          <img
            src={post.avatarUrl || '/default-avatar.png'}
            alt="avatar"
            className="overlay-avatar"
          />
          <span className="overlay-username">{post.username || 'Anonymous'}</span>
        </div>

        <div className="media-container">
          {post.mediaType === 'video' ? (
            <video
              src={post.mediaUrl}
              controls
              muted
              loop
              className="media"
            />
          ) : (
            <img
              src={post.mediaUrl}
              alt="post"
              className="media"
            />
          )}
        </div>

        {/* Vertical Reaction Stack */}
        <div className="reaction-stack">
          <button
            className={liked ? 'liked' : ''}
            onClick={handleLike}
          >
            ❤️ {likeCount}
          </button>
          <button onClick={() => setShowComments(prev => !prev)}>💬</button>
          <button onClick={() => onShare?.(post)}>🔗</button> {/* ✅ Share Trigger */}
          <button ref={bellRef} onClick={handleFollowClick}>
            {isFollowing ? '🔕' : '🔔'}
          </button>
          <button onClick={() => setShowOverflow(prev => !prev)}>⋯</button>
        </div>

        {/* Overflow Menu */}
        {showOverflow && (
          <div className="overflow-menu">
            <button onClick={handleReport}>🚩 Report</button>
            <button onClick={handleSave}>💾 Save</button>
          </div>
        )}
      </div>

      {/* Caption */}
      {post.caption && (
        <p className="caption">{post.caption}</p>
      )}

      {/* Comments */}
      {showComments && <CommentSection postId={post.id} />}

      {/* Unfollow Confirmation */}
      {showUnfollowConfirm && (
        <div className="unfollow-modal">
          <p>Are you sure you want to unfollow this creator?</p>
          <button onClick={confirmUnfollow}>✅ Yes</button>
          <button onClick={() => setShowUnfollowConfirm(false)}>❌ Cancel</button>
        </div>
      )}
    </div>
  );
}