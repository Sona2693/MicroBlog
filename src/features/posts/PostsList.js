import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAllPosts, deletePost } from "./postsSlice";
import PostCard from "./PostCard";
import PostModal from "./PostModal";

const PostsList = ({ onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const posts = useSelector(selectAllPosts);

  const [editingPost, setEditingPost] = useState(null);

  const handleEdit = (post) => {
    if (onEdit) {
      onEdit(post);
    } else {
      setEditingPost(post);
    }
  };

  const handleDelete = (post) => {
    if (onDelete) {
      onDelete(post);
    } else {
      if (window.confirm("Are you sure you want to delete this post?")) {
        dispatch(deletePost(post.id));
      }
    }
  };

  const handleCloseModal = () => {
    setEditingPost(null);
  };

  if (!posts || posts.length === 0) {
    return (
      <div className="card">
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <h3 style={{ margin: "0 0 12px 0", color: "#666" }}>No posts yet</h3>
          <p style={{ margin: "0", color: "#888", fontSize: "14px" }}>
            Be the first to share something! Create a post above to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="posts-list">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {editingPost && (
        <PostModal post={editingPost} onClose={handleCloseModal} />
      )}
    </>
  );
};

export default PostsList;
