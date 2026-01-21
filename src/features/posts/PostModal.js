import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updatePost, selectPostsLoading, selectPostsError } from "./postsSlice";

const MAX_CHARACTERS = 280;

const PostModal = ({ post, onClose }) => {
  const dispatch = useDispatch();
  const loading = useSelector(selectPostsLoading);
  const error = useSelector(selectPostsError);

  const [content, setContent] = useState(post.content);
  const [author, setAuthor] = useState(post.author);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(post.image);
  const [dragOver, setDragOver] = useState(false);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const fileInputRef = useRef(null);

  const charactersLeft = MAX_CHARACTERS - content.length;
  const isOverLimit = charactersLeft < 0;
  const isNearLimit = charactersLeft <= 20 && charactersLeft >= 0;

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleImageSelect = (file) => {
    if (file && file.type.startsWith("image/")) {
      setImage(file);
      setRemoveExistingImage(false);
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
    setRemoveExistingImage(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() || isOverLimit) return;

    const postData = {
      content: content.trim(),
      author: author.trim() || "Anonymous",
    };

    // Handle image updates
    if (removeExistingImage) {
      postData.image = null; // Remove existing image
    } else if (image) {
      postData.image = image; // New image uploaded
    }
    // If neither removeExistingImage nor new image, keep existing image

    try {
      await dispatch(updatePost(post.id, postData));
      onClose();
    } catch (err) {
      // Error is handled by Redux state
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Edit Post</h2>
          <button
            className="modal-close-button"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="edit-author" className="form-label">
                Author
              </label>
              <input
                id="edit-author"
                type="text"
                className="form-control"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Enter author name"
                maxLength={50}
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-content" className="form-label">
                Content
              </label>
              <textarea
                id="edit-content"
                className="form-control content-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Edit your post..."
                maxLength={MAX_CHARACTERS + 50}
              />
              <div
                className={`character-count ${
                  isNearLimit ? "near-limit" : ""
                } ${isOverLimit ? "over-limit" : ""}`}
              >
                <span className={isOverLimit ? "over-limit-text" : ""}>
                  {charactersLeft} characters remaining
                </span>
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
                <div className="upload-text">
                  {imagePreview ? "Change image" : "Add an image"}
                </div>
                <div className="upload-hint">
                  Click to browse or drag & drop
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                style={{ display: "none" }}
              />

              {imagePreview && !removeExistingImage && (
                <div className="image-preview">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="preview-image"
                  />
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

            {error.update && (
              <div className="error-message">{error.update}</div>
            )}
          </form>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="button button-secondary"
            onClick={onClose}
            disabled={loading.update}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button button-primary"
            onClick={handleSubmit}
            disabled={!content.trim() || isOverLimit || loading.update}
          >
            {loading.update ? (
              <>
                <div
                  className="spinner"
                  style={{ width: "16px", height: "16px" }}
                ></div>
                Updating...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostModal;
