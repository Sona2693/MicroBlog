import { createSlice } from "@reduxjs/toolkit";
import postsApi from "../../api/postsApi.js";

// Initial state structure
const initialState = {
  posts: [],
  loading: {
    fetch: false,
    create: false,
    update: false,
    delete: false,
  },
  error: {
    fetch: null,
    create: null,
    update: null,
    delete: null,
  },
  optimistic: {
    posts: [],
    likes: {},
  },
};

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    // Loading state management
    setLoading: (state, action) => {
      const { operation, isLoading } = action.payload;
      state.loading[operation] = isLoading;
    },

    // Error state management
    setError: (state, action) => {
      const { operation, error } = action.payload;
      state.error[operation] = error;
    },

    clearError: (state, action) => {
      const errorType = action.payload;
      if (state.error[errorType]) {
        state.error[errorType] = null;
      }
    },

    // Posts CRUD operations
    setPosts: (state, action) => {
      state.posts = action.payload;
    },

    addPost: (state, action) => {
      state.posts.unshift(action.payload);
    },

    updatePostInState: (state, action) => {
      const index = state.posts.findIndex(
        (post) => post.id === action.payload.id
      );
      if (index !== -1) {
        state.posts[index] = action.payload;
      }
    },

    removePost: (state, action) => {
      state.posts = state.posts.filter((post) => post.id !== action.payload);
    },

    // Optimistic update reducers
    addOptimisticPost: (state, action) => {
      state.optimistic.posts.push(action.payload);
    },

    removeOptimisticPost: (state, action) => {
      state.optimistic.posts = state.optimistic.posts.filter(
        (post) => post.id !== action.payload
      );
    },

    updateOptimisticLike: (state, action) => {
      const { id, likes } = action.payload;
      state.optimistic.likes[id] = likes;
    },

    revertOptimisticLike: (state, action) => {
      const { id } = action.payload;
      delete state.optimistic.likes[id];
    },

    clearOptimisticUpdates: (state) => {
      state.optimistic.posts = [];
      state.optimistic.likes = {};
    },
  },
});

export const {
  setLoading,
  setError,
  clearError,
  setPosts,
  addPost,
  updatePostInState,
  removePost,
  addOptimisticPost,
  removeOptimisticPost,
  updateOptimisticLike,
  revertOptimisticLike,
  clearOptimisticUpdates,
} = postsSlice.actions;

// Action creators for async operations
export const fetchPosts = () => async (dispatch) => {
  dispatch(setLoading({ operation: "fetch", isLoading: true }));
  dispatch(setError({ operation: "fetch", error: null }));

  try {
    const posts = await postsApi.fetchPosts();
    dispatch(setPosts(posts));
  } catch (error) {
    dispatch(setError({ operation: "fetch", error: error.message }));
  } finally {
    dispatch(setLoading({ operation: "fetch", isLoading: false }));
  }
};

export const createPost = (postData) => async (dispatch) => {
  // Optimistic update
  const optimisticPost = {
    ...postData,
    id: `temp-${Date.now()}`,
    timestamp: Date.now(),
    likes: 0,
    isOptimistic: true,
  };
  dispatch(addOptimisticPost(optimisticPost));

  dispatch(setLoading({ operation: "create", isLoading: true }));
  dispatch(setError({ operation: "create", error: null }));

  try {
    const newPost = await postsApi.createPost(postData);
    dispatch(addPost(newPost));
    dispatch(removeOptimisticPost(optimisticPost.id));
  } catch (error) {
    dispatch(removeOptimisticPost(optimisticPost.id));
    dispatch(setError({ operation: "create", error: error.message }));
  } finally {
    dispatch(setLoading({ operation: "create", isLoading: false }));
  }
};

export const updatePost = (id, postData) => async (dispatch) => {
  dispatch(setLoading({ operation: "update", isLoading: true }));
  dispatch(setError({ operation: "update", error: null }));

  try {
    const updatedPost = await postsApi.updatePost(id, postData);
    dispatch(updatePostInState(updatedPost));
  } catch (error) {
    dispatch(setError({ operation: "update", error: error.message }));
  } finally {
    dispatch(setLoading({ operation: "update", isLoading: false }));
  }
};

export const deletePost = (id) => async (dispatch) => {
  dispatch(setLoading({ operation: "delete", isLoading: true }));
  dispatch(setError({ operation: "delete", error: null }));

  try {
    await postsApi.deletePost(id);
    dispatch(removePost(id));
  } catch (error) {
    dispatch(setError({ operation: "delete", error: error.message }));
  } finally {
    dispatch(setLoading({ operation: "delete", isLoading: false }));
  }
};

export const toggleLike = (id) => async (dispatch, getState) => {
  // Optimistic update
  const state = getState();
  const post = selectPostById(state, id);
  if (!post) return;

  const newLikes = post.likes + 1;
  dispatch(updateOptimisticLike({ id, likes: newLikes }));

  try {
    const updatedPost = await postsApi.toggleLike(id);
    dispatch(updatePostInState(updatedPost));
    // Clear optimistic update since we have real data
    dispatch(revertOptimisticLike({ id }));
  } catch (error) {
    // Revert optimistic update on failure
    dispatch(revertOptimisticLike({ id }));
    dispatch(setError({ operation: "update", error: error.message }));
  }
};

// Selectors for accessing state
export const selectAllPosts = (state) => {
  // Combine real posts with optimistic posts, sorted by timestamp
  const allPosts = [...state.posts.posts, ...state.posts.optimistic.posts];
  return allPosts.sort((a, b) => b.timestamp - a.timestamp);
};

export const selectPostById = (state, postId) => {
  return (
    state.posts.posts.find((post) => post.id === postId) ||
    state.posts.optimistic.posts.find((post) => post.id === postId)
  );
};

export const selectPostsLoading = (state) => state.posts.loading;
export const selectPostsError = (state) => state.posts.error;
export const selectOptimisticLikes = (state) => state.posts.optimistic.likes;

// Helper selector to get post with optimistic like count
export const selectPostWithOptimisticLikes = (state, postId) => {
  const post = selectPostById(state, postId);
  if (!post) return null;

  const optimisticLikes = state.posts.optimistic.likes[postId];
  if (optimisticLikes !== undefined) {
    // Create a new object to avoid mutation issues
    return {
      ...post,
      likes: optimisticLikes,
    };
  }

  return post;
};

export default postsSlice.reducer;
