import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts, selectPostsLoading, selectPostsError } from "./postsSlice";
import CreatePost from "./CreatePost";
import PostsList from "./PostsList";

const Feed = () => {
  const dispatch = useDispatch();
  const loading = useSelector(selectPostsLoading);
  const error = useSelector(selectPostsError);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <div className="feed">
      {/* Main Header */}
      <div className="App-header">
        <h1>My Blogging</h1>
      </div>

      <CreatePost />

      {error.fetch && (
        <div className="card">
          <div className="error-message">
            Failed to load posts: {error.fetch}
            <button
              className="button button-secondary"
              onClick={() => dispatch(fetchPosts())}
              style={{ marginLeft: "12px" }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {loading.fetch ? (
        <div className="card">
          <div className="loading">
            <div className="spinner"></div>
            Loading posts...
          </div>
        </div>
      ) : (
        <PostsList />
      )}

      {/* Global loading indicator for other operations */}
      {(loading.create || loading.update || loading.delete) && (
        <div className="global-loading-indicator">
          <div className="loading-toast">
            <div className="spinner"></div>
            {loading.create && "Creating post..."}
            {loading.update && "Updating post..."}
            {loading.delete && "Deleting post..."}
          </div>
        </div>
      )}

      {/* Global error toast for other operations */}
      {(error.create || error.update || error.delete) && (
        <div className="global-error-toast">
          <div className="card">
            <div className="error-message">
              {error.create && `Failed to create post: ${error.create}`}
              {error.update && `Failed to update post: ${error.update}`}
              {error.delete && `Failed to delete post: ${error.delete}`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feed;
