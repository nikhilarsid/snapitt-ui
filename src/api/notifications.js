import { api } from "./client";

export const notificationsApi = {
  getNotification: (id) => api.get(`/api/v1/notifications/${id}`),

  getNotifications: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/notifications?${params}`);
  },

  getUnseenCount: () => api.get("/api/v1/notifications/unseen-count"),

  markAllSeen: () => api.post("/api/v1/notifications/mark-seen"),
};
