import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleLike,
  selectPostsLoading,
  selectPostWithOptimisticLikes,
} from "./postsSlice";

const PostCard = ({ post, onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const loading = useSelector(selectPostsLoading);
  const postWithOptimisticLikes = useSelector((state) =>
    selectPostWithOptimisticLikes(state, post.id)
  );

  // Use the post with optimistic likes if available, otherwise use the original post
  const displayPost = postWithOptimisticLikes || post;

  const handleLike = () => {
    dispatch(toggleLike(post.id));
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(post);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(post);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`card post-card ${post.isOptimistic ? "optimistic" : ""}`}>
      {post.isOptimistic && (
        <div className="optimistic-indicator">Saving...</div>
      )}

      <div className="post-header">
        <div className="post-author">{displayPost.author}</div>
        <div className="post-timestamp">
          {formatTimestamp(displayPost.timestamp)}
        </div>
      </div>

      <div className="post-content">{displayPost.content}</div>

      {displayPost.image && (
        <img
          src={displayPost.image}
          alt="Post content"
          className="post-image"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      )}

      <div className="post-actions">
        <div className="post-stats">
          <span>❤️ {displayPost.likes}</span>
        </div>

        <div className="post-controls">
          <button
            className={`button button-like ${
              displayPost.likes > post.likes ? "liked" : ""
            }`}
            onClick={handleLike}
            disabled={loading.update || post.isOptimistic}
            title="Like this post"
          >
            {loading.update ? "..." : "❤️ Like"}
          </button>

          <button
            className="button button-secondary"
            onClick={handleEdit}
            disabled={loading.update || loading.delete || post.isOptimistic}
            title="Edit post"
          >
            {loading.update ? "Updating..." : "✏️ Edit"}
          </button>

          <button
            className="button button-danger"
            onClick={handleDelete}
            disabled={loading.delete || loading.update || post.isOptimistic}
            title="Delete post"
          >
            {loading.delete ? "Deleting..." : "🗑️ Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
