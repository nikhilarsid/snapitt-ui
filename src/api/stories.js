import { api } from "./client";

export const storiesApi = {
  getStory: (storyId) => api.get(`/api/v1/stories/${storyId}`),

  getUserStories: (username, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/stories/user/${username}?${params}`);
  },

  getMyStories: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/stories/me?${params}`);
  },

  createStory: (data) => api.post("/api/v1/stories", data),

  deleteStory: (storyId) => api.delete(`/api/v1/stories/${storyId}`),
};
