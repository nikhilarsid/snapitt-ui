import { api } from "./client";

export const postsApi = {
  getPost: (postId) => api.get(`/api/v1/posts/${postId}`),

  getUserPosts: (username, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/posts/user/${username}?${params}`);
  },

  getMyPosts: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/posts/me?${params}`);
  },

  createPost: (data) => api.post("/api/v1/posts", data),

  deletePost: (postId) => api.delete(`/api/v1/posts/${postId}`),

  likePost: (postId) => api.post(`/api/v1/posts/${postId}/like`),

  unlikePost: (postId) => api.delete(`/api/v1/posts/${postId}/like`),
};
