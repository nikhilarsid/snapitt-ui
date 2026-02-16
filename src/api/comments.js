import { api } from "./client";

export const commentsApi = {
  getComment: (postId, commentId) =>
    api.get(`/api/v1/posts/${postId}/comments/${commentId}`),

  getComments: (postId, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/posts/${postId}/comments?${params}`);
  },

  getReplies: (postId, commentId, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(
      `/api/v1/posts/${postId}/comments/${commentId}/replies?${params}`,
    );
  },

  createComment: (postId, data) =>
    api.post(`/api/v1/posts/${postId}/comments`, data),

  deleteComment: (commentId) =>
    api.delete(`/api/v1/posts/comments/${commentId}`),
};
