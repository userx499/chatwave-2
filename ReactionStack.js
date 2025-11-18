import React, { useState } from 'react';

/**
 * ReactionStack
 * props:
 *  - movieId: string
 *  - orientation: 'vertical' | 'horizontal' (default 'vertical')
 *  - initial: { heart: number, comments: number, shares: number }
 *  - onReact: ({ type, movieId, added }) => void
 *  - onOpenComments: (movieId) => void
 */
export default function ReactionStack({
  movieId,
  orientation = 'vertical',
  initial = { heart: 0, comments: 0, shares: 0 },
  onReact,
  onOpenComments,
}) {
  const [counts, setCounts] = useState(initial);
  const [active, setActive] = useState({ heart: false });

  const size = 56; // hit target ~44-56px
  const iconSize = 22;

  const handleHeart = () => {
    const added = !active.heart;
    setActive(prev => ({ ...prev, heart: !prev.heart }));
    setCounts(prev => ({ ...prev, heart: prev.heart + (added ? 1 : -1) }));
    onReact?.({ type: 'heart', movieId, added });
  };

  const handleComments = () => {
    onOpenComments?.(movieId);
  };

  const handleShare = async () => {
    // optimistic local increment for UI
    setCounts(prev => ({ ...prev, shares: prev.shares + 1 }));
    onReact?.({ type: 'share', movieId, added: true });

    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: `Check this out:`,
          url: window.location.href,
        });
      } catch (e) {
        // user cancelled
      }
    } else {
      // fallback copy
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch (e) {}
    }
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: orientation === 'vertical' ? 'column' : 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
  };

  const buttonBase = (isActive) => ({
    width: size,
    height: size,
    minWidth: size,
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: isActive ? 'linear-gradient(135deg,#ff7a88,#ff7a5a)' : 'rgba(255,255,255,0.04)',
    color: isActive ? '#fff' : '#e6eef6',
    border: 'none',
    cursor: 'pointer',
    padding: 8,
    transition: 'transform 140ms, box-shadow 140ms',
    boxShadow: isActive ? '0 8px 20px rgba(0,0,0,0.35)' : 'none',
  });

  const iconStyle = (sizePx) => ({ fontSize: sizePx, lineHeight: 1 });

  const counterStyle = { fontSize: 12, marginTop: 6, color: 'rgba(230,238,246,0.9)' };

  return (
    <div role="toolbar" aria-label="Reactions" style={containerStyle}>
      {/* Heart */}
      <button
        aria-pressed={active.heart}
        aria-label={`Like. ${counts.heart} likes`}
        title="Like"
        onClick={handleHeart}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleHeart(); } }}
        style={buttonBase(active.heart)}
      >
        <div style={iconStyle(iconSize)}>{active.heart ? '💖' : '🤍'}</div>
        <div aria-hidden style={counterStyle}>{counts.heart || ''}</div>
      </button>

      {/* Comments */}
      <button
        aria-label={`Comments. ${counts.comments} comments`}
        title="Comments"
        onClick={handleComments}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleComments(); } }}
        style={buttonBase(false)}
      >
        <div style={iconStyle(iconSize)}>💬</div>
        <div aria-hidden style={counterStyle}>{counts.comments || ''}</div>
      </button>

      {/* Share */}
      <button
        aria-label={`Share. ${counts.shares} shares`}
        title="Share"
        onClick={handleShare}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleShare(); } }}
        style={buttonBase(false)}
      >
        <div style={iconStyle(iconSize)}>🔗</div>
        <div aria-hidden style={counterStyle}>{counts.shares || ''}</div>
      </button>
    </div>
  );
}