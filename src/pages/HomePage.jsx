import React, {
  useCallback,
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";
import { feedApi } from "../api/feed";
import PostCard from "../components/Post/PostCard";
import StoryBar from "../components/Story/StoryBar";
import PullToRefresh from "../components/Common/PullToRefresh";
import Loader from "../components/Common/Loader";
import ErrorMessage from "../components/Common/ErrorMessage";
import { useAuth } from "../context/AuthContext";
import { useFeedCache } from "../context/FeedCacheContext";

const styles = {
  container: {
    maxWidth: 470,
    margin: "0 auto",
    padding: "8px 16px 20px",
  },
  welcome: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#8e8e8e",
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: 600,
    color: "#262626",
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 14,
    lineHeight: 1.6,
  },
};

export default function HomePage() {
  const { user } = useAuth();
  const { getCache, updateCache } = useFeedCache();

  const cache = getCache();
  const hadCachedData = useRef(
    cache.feedItems !== null && cache.feedItems.length > 0,
  );

  const [items, setItems] = useState(cache.feedItems || []);
  const [cursor, setCursor] = useState(cache.feedCursor || null);
  const [hasMore, setHasMore] = useState(cache.feedHasMore !== false);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(!hadCachedData.current);
  const [error, setError] = useState(null);
  const [injectedPosts, setInjectedPosts] = useState(cache.injectedPosts || []);

  const injectedTimers = useRef([]);
  const observerRef = useRef(null);
  const scrollRestored = useRef(false);

  // Persist state to cache on every change
  useEffect(() => {
    updateCache({
      feedItems: items,
      feedCursor: cursor,
      feedHasMore: hasMore,
      injectedPosts,
    });
  }, [items, cursor, hasMore, injectedPosts, updateCache]);

  // Save scroll position on unmount
  useEffect(() => {
    return () => {
      updateCache({ feedScrollY: window.scrollY });
    };
  }, [updateCache]);

  // Restore scroll position after cached data renders
  useLayoutEffect(() => {
    if (hadCachedData.current && !scrollRestored.current) {
      scrollRestored.current = true;
      const savedY = getCache().feedScrollY || 0;
      if (savedY > 0) {
        requestAnimationFrame(() => {
          window.scrollTo(0, savedY);
        });
      }
    }
  }, [getCache]);

  // Listen for new post creation events and inject at top for 5 minutes
  useEffect(() => {
    const handler = (e) => {
      const newPost = e.detail;
      if (!newPost) return;
      const enriched = {
        ...newPost,
        authorUsername: newPost.authorUsername || user?.username,
        authorAvatarUrl: newPost.authorAvatarUrl || user?.avatarUrl,
        canDelete: true,
        likedByViewer: false,
        likeCount: 0,
        commentCount: 0,
        createdAt: newPost.createdAt || new Date().toISOString(),
        _injectedAt: Date.now(),
      };
      setInjectedPosts((prev) => [enriched, ...prev]);
      const timer = setTimeout(
        () => {
          setInjectedPosts((prev) => prev.filter((p) => p.id !== enriched.id));
        },
        5 * 60 * 1000,
      );
      injectedTimers.current.push(timer);
    };
    window.addEventListener("snappit:post-created", handler);
    return () => {
      window.removeEventListener("snappit:post-created", handler);
      injectedTimers.current.forEach(clearTimeout);
    };
  }, [user]);

  // Load more feed data
  const loadMore = useCallback(
    async (reset = false) => {
      if (loading) return;
      setLoading(true);
      setError(null);
      try {
        const cursorToUse = reset ? null : cursor;
        const result = await feedApi.getPostFeed(20, cursorToUse);
        const newItems = result?.data || [];
        const nextCursor = result?.nextCursor || null;
        setItems((prev) => (reset ? newItems : [...prev, ...newItems]));
        setCursor(nextCursor);
        setHasMore(!!nextCursor);
      } catch (err) {
        setError(err.message || "Failed to load");
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    },
    [cursor, loading],
  );

  // Initial load only if no cached data
  useEffect(() => {
    if (!hadCachedData.current) {
      loadMore(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(async () => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
    setInitialLoad(true);
    setError(null);
    setLoading(true);
    try {
      const result = await feedApi.getPostFeed(20, null);
      const newItems = result?.data || [];
      const nextCursor = result?.nextCursor || null;
      setItems(newItems);
      setCursor(nextCursor);
      setHasMore(!!nextCursor);
    } catch (err) {
      setError(err.message || "Failed to load");
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, []);

  // Infinite scroll observer
  const lastElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loading) {
            loadMore();
          }
        },
        { threshold: 0.1 },
      );
      if (node) observerRef.current.observe(node);
    },
    [loading, hasMore, loadMore],
  );

  const handlePostSeen = async (feedPostId) => {
    try {
      await feedApi.markPostSeen(feedPostId);
    } catch {}
  };

  const handleDelete = (postId) => {
    setInjectedPosts((prev) => prev.filter((p) => p.id !== postId));
    setItems((prev) =>
      prev.filter((item) => {
        const p = item.post || item;
        return p.id !== postId;
      }),
    );
  };

  // Merge injected posts at top, dedup against feed items
  const feedItemIds = new Set(items.map((item) => (item.post || item).id));
  const visibleInjected = injectedPosts.filter((p) => !feedItemIds.has(p.id));
  const allPosts = [
    ...visibleInjected.map((p) => ({ post: p, _injected: true })),
    ...items,
  ];

  return (
    <PullToRefresh onRefresh={refresh}>
      <div style={styles.container}>
        <StoryBar />

        {initialLoad && loading ? (
          <Loader />
        ) : error ? (
          <ErrorMessage message={error} onRetry={refresh} />
        ) : items.length === 0 && visibleInjected.length === 0 ? (
          <div style={styles.welcome}>
            <div style={styles.welcomeTitle}>
              Welcome to Engati Socials, {user?.name || user?.username}!
            </div>
            <p style={styles.welcomeText}>
              Follow people to see their posts and stories in your feed.
              <br />
              Or create your first post using the + button.
            </p>
          </div>
        ) : (
          allPosts.map((item, i) => {
            const post = item.post || item;
            return (
              <div
                key={post.id || i}
                ref={i === allPosts.length - 1 ? lastElementRef : null}
                onMouseEnter={() => {
                  if (item.id && !item.seen) handlePostSeen(item.id);
                }}
              >
                <PostCard post={post} onDelete={handleDelete} />
              </div>
            );
          })
        )}

        {loading && !initialLoad && <Loader size={24} />}

        {!hasMore && items.length > 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "32px 0",
              color: "#8e8e8e",
              fontSize: 14,
            }}
          >
            You're all caught up! ✓
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
