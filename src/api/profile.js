import { api } from "./client";

export const profileApi = {
  getPublicProfile: (username) => api.get(`/v1/profile/${username}`),

  getMyProfile: () => api.get("/v1/profile/my"),

  updateProfile: (data) => api.patch("/v1/profile", data),

  searchProfiles: (query, limit = 20) =>
    api.get(`/api/v1/search?query=${encodeURIComponent(query)}&limit=${limit}`),
};
