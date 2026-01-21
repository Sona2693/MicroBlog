// Mock API for posts with in-memory storage and image support
// Simulates realistic network delays and provides CRUD operations

let posts = [
  {
    id: "1",
    content:
      "Welcome to My Blogging! 🎉 Share your thoughts and beautiful moments with the world.",
    author: "My Blogging Team",
    timestamp: Date.now() - 3600000, // 1 hour ago
    likes: 12,
    image: null,
  },
  {
    id: "2",
    content:
      "Just discovered this amazing sunset view from my balcony! Sometimes the best moments are right at home. 🌅",
    author: "Nature Lover",
    timestamp: Date.now() - 7200000, // 2 hours ago
    likes: 8,
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=300&fit=crop",
  },
  {
    id: "3",
    content:
      "Coffee and code - the perfect combination for a productive morning! ☕️💻",
    author: "Developer",
    timestamp: Date.now() - 10800000, // 3 hours ago
    likes: 15,
    image: null,
  },
];

let nextId = 4;

// Simulate network delay
const delay = (ms = Math.random() * 1000 + 500) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Simulate occasional network errors (5% chance)
const maybeThrowError = () => {
  if (Math.random() < 0.05) {
    throw new Error("Network error occurred. Please try again.");
  }
};

// Convert File object to data URL for storage
const fileToDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const postsApi = {
  // Fetch all posts
  async fetchPosts() {
    await delay();
    maybeThrowError();

    // Return posts sorted by timestamp (newest first)
    return [...posts].sort((a, b) => b.timestamp - a.timestamp);
  },

  // Create a new post
  async createPost(postData) {
    await delay();
    maybeThrowError();

    // Validation
    if (!postData.content) {
      throw new Error("Post content is required");
    }

    const trimmedContent = postData.content.trim();
    if (!trimmedContent) {
      throw new Error("Post content cannot be empty");
    }

    if (trimmedContent.length > 280) {
      throw new Error("Post content cannot exceed 280 characters");
    }

    // Handle image upload if present
    let imageUrl = null;
    if (postData.image) {
      imageUrl = await fileToDataUrl(postData.image);
    }

    const newPost = {
      id: String(nextId++),
      content: trimmedContent,
      author: postData.author || "Anonymous User",
      timestamp: Date.now(),
      likes: 0,
      image: imageUrl,
    };

    posts.unshift(newPost);
    return newPost;
  },

  // Update an existing post
  async updatePost(id, postData) {
    await delay();
    maybeThrowError();

    const postIndex = posts.findIndex((post) => post.id === id);
    if (postIndex === -1) {
      throw new Error("Post does not exist");
    }

    // Validate content if provided
    if (postData.content !== undefined) {
      const trimmedContent = postData.content.trim();
      if (!trimmedContent) {
        throw new Error("Post content cannot be empty");
      }
      if (trimmedContent.length > 280) {
        throw new Error("Post content cannot exceed 280 characters");
      }
    }

    // Handle image update if present
    let imageUrl = posts[postIndex].image; // Keep existing image by default
    if (postData.image !== undefined) {
      if (postData.image === null) {
        imageUrl = null; // Remove image
      } else if (postData.image instanceof File) {
        imageUrl = await fileToDataUrl(postData.image); // New image
      }
      // If postData.image is a string, keep it as is (existing image URL)
    }

    const updatedPost = {
      ...posts[postIndex],
      content: postData.content?.trim() || posts[postIndex].content,
      author: postData.author || posts[postIndex].author,
      image: imageUrl,
    };

    posts[postIndex] = updatedPost;
    return updatedPost;
  },

  // Delete a post
  async deletePost(id) {
    await delay();
    maybeThrowError();

    const postIndex = posts.findIndex((post) => post.id === id);
    if (postIndex === -1) {
      throw new Error("Post does not exist");
    }

    posts.splice(postIndex, 1);
    return { success: true, id };
  },

  // Toggle like on a post
  async toggleLike(id) {
    await delay();
    maybeThrowError();

    const postIndex = posts.findIndex((post) => post.id === id);
    if (postIndex === -1) {
      throw new Error("Post does not exist");
    }

    // Create a new post object with incremented likes (avoid mutation)
    const updatedPost = {
      ...posts[postIndex],
      likes: posts[postIndex].likes + 1,
    };

    posts[postIndex] = updatedPost;
    return updatedPost;
  },
};

export default postsApi;
