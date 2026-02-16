import { api } from "./client";

export const followApi = {
  follow: (username) => api.post(`/api/v1/follow/${username}`),

  unfollow: (username) => api.delete(`/api/v1/follow/${username}`),

  approve: (username) => api.post(`/api/v1/follow/${username}/approve`),

  reject: (username) => api.post(`/api/v1/follow/${username}/reject`),

  getFollowers: (username, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/follow/${username}/followers?${params}`);
  },

  getFollowing: (username, limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/follow/${username}/following?${params}`);
  },

  getMyFollowers: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/follow/my/followers?${params}`);
  },

  getMyFollowing: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/follow/my/following?${params}`);
  },

  getPendingRequests: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/follow/my/pending?${params}`);
  },
};
