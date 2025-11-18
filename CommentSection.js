import React from 'react';
import CommentList from './CommentList';
import CommentForm from './CommentForm';

export default function CommentSection({ postId }) {
  return (
    <div className="comment-section">
      <CommentList postId={postId} />
      <CommentForm postId={postId} />
    </div>
  );
}