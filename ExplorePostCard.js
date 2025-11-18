import React from 'react';
import LikeButton from './LikeButton';
import CommentSection from './CommentSection';
import ShareModalLauncher from './ShareModalLauncher';

export default function ExplorePostCard({ post, darkMode, handleFollowToggle, openMenuId, setOpenMenuId }) {
  if (!post) return null;

  const mediaStyle = {
    width: '100%',
    height: 0,
    paddingBottom: '100%',
    objectFit: 'cover',
    display: 'block',
    borderRadius: '12px'
  };

  const overlayTopRight = {
    position: 'absolute',
    top: 8,
    right: 8,
    display: 'flex',
    gap: 6,
    zIndex: 5
  };

  const captionStyle = {
    padding: '8px 6px',
    fontSize: 13,
    color: darkMode ? '#e6edf3' : '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  };

  const actionRowCompact = {
    display: 'flex',
    gap: 12,
    padding: '6px',
    alignItems: 'center',
    justifyContent: 'flex-start'
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'relative', width: '100%' }}>
        {post.type === 'video' ? (
          <video src={post.mediaUrl} muted playsInline preload="metadata" style={mediaStyle} />
        ) : (
          <img src={post.mediaUrl || post.cover || ''} alt={post.title || ''} style={mediaStyle} />
        )}

        <div style={overlayTopRight}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFollowToggle(post.uid);
            }}
            style={{
              background: 'rgba(0,0,0,0.45)',
              border: 'none',
              padding: 6,
              borderRadius: 8,
              color: '#fff',
              cursor: 'pointer'
            }}
            aria-label="Follow"
            title="Follow"
          >
            🔔
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId(openMenuId === post.id ? null : post.id);
            }}
            style={{
              background: 'rgba(0,0,0,0.45)',
              border: 'none',
              padding: 6,
              borderRadius: 8,
              color: '#fff',
              cursor: 'pointer'
            }}
            aria-label="More"
          >
            ⋮
          </button>
        </div>
      </div>

      <div style={captionStyle}>{post.title || post.content || ''}</div>

      <div style={actionRowCompact}>
        <LikeButton postId={post.id} />
        <button
          onClick={() => console.log('Comment', post.id)}
          style={{ background: 'transparent', border: 'none', color: darkMode ? '#e6edf3' : '#111827', cursor: 'pointer' }}
        >
          💬
        </button>
        <button
          onClick={() => console.log('Share', post.id)}
          style={{ background: 'transparent', border: 'none', color: darkMode ? '#e6edf3' : '#111827', cursor: 'pointer' }}
        >
          🔗
        </button>
      </div>
    </div>
  );
}