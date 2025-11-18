import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

function LikeButton({ postId }) {
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const checkLike = async () => {
      if (!user || !postId) return;
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const likes = postSnap.data().likes || [];
        setLiked(likes.includes(user.uid));
      }
    };
    checkLike();
  }, [postId, user]);

  const toggleLike = async () => {
    if (!user || !postId || loading) return;
    setLoading(true);
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      likes: liked ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
    setLiked(!liked);
    setLoading(false);
  };

  return (
    <button onClick={toggleLike} disabled={!user || loading}>
      {liked ? '💖 Unlike' : '🤍 Like'}
    </button>
  );
}

export default LikeButton;