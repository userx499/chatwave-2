import { useState } from 'react';
import ShareModal from './ShareModal';

export default function ShareModalLauncher() {
  const [visible, setVisible] = useState(false);
  const [post, setPost] = useState(null);

  const openShare = (postData) => {
    setPost(postData);
    setVisible(true);
  };

  const closeShare = () => {
    setVisible(false);
    setPost(null);
  };

  return (
    <>
      {visible && <ShareModal post={post} onClose={closeShare} />}
      {/* Expose openShare to other components via context or props */}
    </>
  );
}