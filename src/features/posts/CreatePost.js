import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createPost, selectPostsLoading, selectPostsError } from "./postsSlice";

const MAX_CHARACTERS = 280;

const CreatePost = () => {
  const dispatch = useDispatch();
  const loading = useSelector(selectPostsLoading);
  const error = useSelector(selectPostsError);

  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const charactersUsed = content.length;
  const charactersLeft = MAX_CHARACTERS - charactersUsed;
  const isOverLimit = charactersLeft < 0;
  const isNearLimit = charactersLeft <= 20 && charactersLeft >= 0;

  const handleImageSelect = (file) => {
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleImageSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleImageSelect(file);
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) return;

    const postData = {
      content: content.trim(),
      author: author.trim() || "Anonymous User",
      image: image,
    };

    try {
      await dispatch(createPost(postData));
      // Reset form on success
      setContent("");
      setAuthor("");
      setImage(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      // Error is handled by Redux state
    }
  };

  return (
    <div className="card create-post-card">
      <form className="create-post-form" onSubmit={handleSubmit}>
        <div className="form-header">
          <h3>Create a New Post</h3>
        </div>

        <div className="form-group">
          <label htmlFor="author" className="form-label">
            Author (optional)
          </label>
          <input
            id="author"
            type="text"
            className="form-control"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (defaults to Anonymous User)"
            maxLength={50}
          />
        </div>

        <div className="form-group">
          <label htmlFor="content" className="form-label">
            What's on your mind?
          </label>
          <textarea
            id="content"
            className="form-control content-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts... (max 280 characters)"
            maxLength={300} // Allow typing over limit for UX
            rows={4}
          />
          <div
            className={`character-count ${isNearLimit ? "near-limit" : ""} ${
              isOverLimit ? "over-limit" : ""
            }`}
          >
            {charactersUsed}/280 characters
            {isOverLimit && (
              <span> ({Math.abs(charactersLeft)} over limit)</span>
            )}
          </div>
        </div>

        {/* Image Upload Section */}
        <div className="image-upload-container">
          <div
            className={`image-upload-area ${dragOver ? "dragover" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">📷</div>
            <div className="upload-text">Add an image to your post</div>
            <div className="upload-hint">Click to browse or drag & drop</div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            style={{ display: "none" }}
          />

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" className="preview-image" />
              <button
                type="button"
                className="remove-image"
                onClick={removeImage}
                title="Remove image"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {error.create && <div className="error-message">{error.create}</div>}

        <div className="form-actions">
          <button
            type="submit"
            className="button button-primary"
            disabled={loading.create}
          >
            {loading.create ? "Creating..." : "Create Post"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
