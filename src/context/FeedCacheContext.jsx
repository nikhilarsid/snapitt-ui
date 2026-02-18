import React, { createContext, useContext, useRef, useCallback } from "react";

const FeedCacheContext = createContext(null);

/**
 * In-memory cache for feed data, scroll positions, and story bar state.
 * Persists across navigations since the provider lives above the router outlet.
 */
export function FeedCacheProvider({ children }) {
  const cacheRef = useRef({
    // Home feed
    feedItems: null, // array of feed posts
    feedCursor: null, // pagination cursor
    feedHasMore: true,
    feedScrollY: 0,
    injectedPosts: [],

    // Story bar
    stories: null, // null = not loaded yet, [] = loaded empty
    hasOwnStory: null, // null = unknown, true/false = known

    // Profile caches keyed by username
    profiles: {}, // { [username]: { items, cursor, hasMore, scrollY, profile } }
  });

  const getCache = useCallback(() => cacheRef.current, []);

  const updateCache = useCallback((updates) => {
    cacheRef.current = { ...cacheRef.current, ...updates };
  }, []);

  const getProfileCache = useCallback((username) => {
    return cacheRef.current.profiles[username] || null;
  }, []);

  const setProfileCache = useCallback((username, data) => {
    cacheRef.current = {
      ...cacheRef.current,
      profiles: {
        ...cacheRef.current.profiles,
        [username]: { ...cacheRef.current.profiles[username], ...data },
      },
    };
  }, []);

  const clearFeedCache = useCallback(() => {
    cacheRef.current = {
      ...cacheRef.current,
      feedItems: null,
      feedCursor: null,
      feedHasMore: true,
      feedScrollY: 0,
      injectedPosts: [],
      stories: null,
      hasOwnStory: null,
    };
  }, []);

  const clearProfileCache = useCallback((username) => {
    if (username) {
      const { [username]: _, ...rest } = cacheRef.current.profiles;
      cacheRef.current = { ...cacheRef.current, profiles: rest };
    } else {
      cacheRef.current = { ...cacheRef.current, profiles: {} };
    }
  }, []);

  return (
    <FeedCacheContext.Provider
      value={{
        getCache,
        updateCache,
        getProfileCache,
        setProfileCache,
        clearFeedCache,
        clearProfileCache,
      }}
    >
      {children}
    </FeedCacheContext.Provider>
  );
}

export function useFeedCache() {
  const ctx = useContext(FeedCacheContext);
  if (!ctx)
    throw new Error("useFeedCache must be used within FeedCacheProvider");
  return ctx;
}
