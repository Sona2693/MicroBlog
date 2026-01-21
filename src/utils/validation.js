// Validation utilities for post content and user input

const MAX_POST_LENGTH = 280;
const MAX_AUTHOR_LENGTH = 50;

/**
 * Validates post content according to business rules
 * @param {string} content - The post content to validate
 * @returns {Object} - Validation result with isValid and errors
 */
export const validatePostContent = (content) => {
  const errors = [];

  // Check if content exists and is not just whitespace
  if (!content || !content.trim()) {
    errors.push("Post content cannot be empty");
  }

  // Check character limit
  if (content && content.length > MAX_POST_LENGTH) {
    errors.push(`Post content cannot exceed ${MAX_POST_LENGTH} characters`);
  }

  // Basic sanitization check for potentially malicious content
  const suspiciousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
  ];

  const hasSuspiciousContent = suspiciousPatterns.some((pattern) =>
    pattern.test(content)
  );

  if (hasSuspiciousContent) {
    errors.push("Post content contains invalid characters or scripts");
  }

  return {
    isValid: errors.length === 0,
    errors,
    characterCount: content ? content.length : 0,
    charactersRemaining: MAX_POST_LENGTH - (content ? content.length : 0),
  };
};

/**
 * Validates author name
 * @param {string} author - The author name to validate
 * @returns {Object} - Validation result with isValid and errors
 */
export const validateAuthor = (author) => {
  const errors = [];

  // Author is optional, but if provided, must meet criteria
  if (author && author.length > MAX_AUTHOR_LENGTH) {
    errors.push(`Author name cannot exceed ${MAX_AUTHOR_LENGTH} characters`);
  }

  // Check for suspicious content in author name
  const suspiciousPatterns = [
    /<[^>]*>/g, // HTML tags
    /javascript:/gi,
    /on\w+\s*=/gi,
  ];

  const hasSuspiciousContent = suspiciousPatterns.some((pattern) =>
    pattern.test(author || "")
  );

  if (hasSuspiciousContent) {
    errors.push("Author name contains invalid characters");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validates image file for upload
 * @param {File} file - The image file to validate
 * @returns {Object} - Validation result with isValid and errors
 */
export const validateImageFile = (file) => {
  const errors = [];
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];

  if (!file) {
    return { isValid: true, errors: [] }; // No file is valid (optional)
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
  }

  // Check file size
  if (file.size > maxSize) {
    errors.push("Image file size cannot exceed 5MB");
  }

  return {
    isValid: errors.length === 0,
    errors,
    fileSize: file.size,
    fileType: file.type,
  };
};

/**
 * Sanitizes text content by removing potentially harmful characters
 * @param {string} text - The text to sanitize
 * @returns {string} - Sanitized text
 */
export const sanitizeText = (text) => {
  if (!text) return "";

  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Remove script tags
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocols
    .replace(/on\w+\s*=/gi, "") // Remove event handlers
    .trim();
};

/**
 * Validates complete post data before submission
 * @param {Object} postData - The post data to validate
 * @returns {Object} - Comprehensive validation result
 */
export const validatePostData = (postData) => {
  const { content, author, image } = postData;

  const contentValidation = validatePostContent(content);
  const authorValidation = validateAuthor(author);
  const imageValidation = validateImageFile(image);

  const allErrors = [
    ...contentValidation.errors,
    ...authorValidation.errors,
    ...imageValidation.errors,
  ];

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    content: contentValidation,
    author: authorValidation,
    image: imageValidation,
  };
};

// Export constants for use in components
export const VALIDATION_CONSTANTS = {
  MAX_POST_LENGTH,
  MAX_AUTHOR_LENGTH,
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,
  ALLOWED_IMAGE_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ],
};
