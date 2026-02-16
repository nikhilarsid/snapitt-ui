import { api } from "./client";

export const feedApi = {
  getPostFeed: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/feed/posts?${params}`);
  },

  getStoryFeed: (limit = 20, cursor) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set("cursor", cursor);
    return api.get(`/api/v1/feed/stories?${params}`);
  },

  markPostSeen: (feedPostId) =>
    api.patch(`/api/v1/feed/see/post/${feedPostId}`),

  markStorySeen: (feedStoryId) =>
    api.patch(`/api/v1/feed/see/story/${feedStoryId}`),

  markStorySeenByCreator: (creatorUsername) =>
    api.patch(`/api/v1/feed/see/story/by-creator/${creatorUsername}`),
};
