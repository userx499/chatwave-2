import { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { doc, setDoc, deleteDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { FaHeart, FaRegHeart, FaCommentAlt, FaShare, FaBell, FaEllipsisH } from 'react-icons/fa';

export default function ReactionBar({ movieId, onComment, onShare, onFollow, onOverflow, isFollowing }) {
  const [userReaction, setUserReaction] = useState(null);
  const [counts, setCounts] = useState({ '❤️': 0 });
  const uid = auth.currentUser?.uid;

  // Load user's reaction
  useEffect(() => {
    if (!uid) return;
    const ref = doc(db, 'movies', movieId.toString(), 'reactions', uid);
    getDoc(ref).then((snap) => {
      if (snap.exists()) setUserReaction(snap.data().emoji);
    });
  }, [uid, movieId]);

  // Live count updates
  useEffect(() => {
    const ref = doc(db, 'movies', movieId.toString(), 'reactionCounts');
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) setCounts(snap.data());
    });
  }, [movieId]);

  const react = async () => {
    if (!uid) return alert('Please log in to react');
    const reactionRef = doc(db, 'movies', movieId.toString(), 'reactions', uid);
    const countRef = doc(db, 'movies', movieId.toString(), 'reactionCounts');

    const prevEmoji = userReaction;
    const newEmoji = prevEmoji === '❤️' ? null : '❤️';

    if (newEmoji) {
      await setDoc(reactionRef, { emoji: newEmoji });
    } else {
      await deleteDoc(reactionRef);
    }

    const snap = await getDoc(countRef);
    const current = snap.exists() ? snap.data() : {};
    const updated = { ...current };

    if (prevEmoji) updated[prevEmoji] = Math.max((updated[prevEmoji] || 1) - 1, 0);
    if (newEmoji) updated[newEmoji] = (updated[newEmoji] || 0) + 1;

    await setDoc(countRef, updated);
    setUserReaction(newEmoji);
  };

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginTop: 20 }}>
      {/* ❤️ Heart */}
      <button onClick={react} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        {userReaction === '❤️' ? <FaHeart color="#ef4444" size={20} /> : <FaRegHeart color="#6b7280" size={20} />}
        <span style={{ marginLeft: 6 }}>{counts['❤️'] || 0}</span>
      </button>

      {/* 💬 Comment */}
      <button onClick={onComment} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <FaCommentAlt color="#6b7280" size={18} />
      </button>

      {/* 🔗 Share */}
      <button onClick={onShare} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <FaShare color="#6b7280" size={18} />
      </button>

      {/* 🔔 Follow */}
      {!isFollowing && (
        <button onClick={onFollow} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <FaBell color="#6b7280" size={18} />
        </button>
      )}

      {/* ⋯ Overflow */}
      <button onClick={onOverflow} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <FaEllipsisH color="#6b7280" size={18} />
      </button>
    </div>
  );
}