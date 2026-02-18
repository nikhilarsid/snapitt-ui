import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useLayoutEffect,
} from "react";
import { useParams, Link } from "react-router-dom";
import { profileApi } from "../api/profile";
import { postsApi } from "../api/posts";
import { useAuth } from "../context/AuthContext";
import { useFeedCache } from "../context/FeedCacheContext";
import ProfileHeader from "../components/Profile/ProfileHeader";
import CommentSection from "../components/Comment/CommentSection";
import Avatar from "../components/Common/Avatar";
import PullToRefresh from "../components/Common/PullToRefresh";
import Loader from "../components/Common/Loader";
import ErrorMessage from "../components/Common/ErrorMessage";
import Icon from "../components/Common/Icon";
import timeAgo from "../utils/timeAgo";

const styles = {
  container: {
    maxWidth: 935,
    margin: "0 auto",
    padding: "0 16px",
  },
  tabs: {
    display: "flex",
    justifyContent: "center",
    borderTop: "1px solid #dbdbdb",
    gap: 40,
  },
  tab: (active) => ({
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "16px 0",
    fontSize: 12,
    fontWeight: 600,
    color: active ? "#262626" : "#8e8e8e",
    textTransform: "uppercase",
    letterSpacing: 1,
    cursor: "pointer",
    marginTop: -1,
    background: "none",
    border: "none",
    borderTop: active ? "1px solid #262626" : "1px solid transparent",
  }),
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 4,
    marginBottom: 24,
  },
  gridItem: {
    position: "relative",
    paddingBottom: "100%",
    overflow: "hidden",
    background: "#efefef",
  },
  gridImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "opacity 0.2s",
  },
  gridOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    opacity: 0,
    transition: "opacity 0.2s",
    color: "#fff",
    fontWeight: 600,
    fontSize: 14,
  },
  overlayStat: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  empty: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#262626",
  },
  emptyIcon: {
    width: 62,
    height: 62,
    border: "2px solid #262626",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: 300,
    marginBottom: 8,
  },
  forbidden: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#8e8e8e",
  },
  forbiddenIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
};

export default function ProfilePage() {
  const { username } = useParams();
  const { user } = useAuth();
  const { getProfileCache, setProfileCache } = useFeedCache();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [overlayLiked, setOverlayLiked] = useState(false);
  const [overlayLikeCount, setOverlayLikeCount] = useState(0);

  const isOwnProfile = user?.username === username;

  // Profile-level cached data
  const cached = getProfileCache(username);
  const hadCachedData = useRef(
    cached && cached.items && cached.items.length > 0,
  );

  const [items, setItems] = useState(cached?.items || []);
  const [cursor, setCursor] = useState(cached?.cursor || null);
  const [hasMore, setHasMore] = useState(cached?.hasMore !== false);
  const [postsLoading, setPostsLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(!hadCachedData.current);

  const observerRef = useRef(null);
  const scrollRestored = useRef(false);

  // Restore profile from cache OR reset state on username change
  useEffect(() => {
    const c = getProfileCache(username);
    const hasCached = c && c.items && c.items.length > 0;
    hadCachedData.current = hasCached;
    scrollRestored.current = false;

    if (hasCached) {
      setItems(c.items);
      setCursor(c.cursor || null);
      setHasMore(c.hasMore !== false);
      setInitialLoad(false);
      if (c.profile) {
        setProfile(c.profile);
        setProfileLoading(false);
      } else {
        loadProfile();
      }
    } else {
      setItems([]);
      setCursor(null);
      setHasMore(true);
      setInitialLoad(true);
      loadProfile();
    }
    setSelectedPost(null);
    setAccessDenied(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  // Persist post state to cache
  useEffect(() => {
    setProfileCache(username, { items, cursor, hasMore });
  }, [items, cursor, hasMore, username, setProfileCache]);

  // Persist profile to cache
  useEffect(() => {
    if (profile) setProfileCache(username, { profile });
  }, [profile, username, setProfileCache]);

  // Save scroll position on unmount
  useEffect(() => {
    return () => {
      setProfileCache(username, { scrollY: window.scrollY });
    };
  }, [username, setProfileCache]);

  // Restore scroll position
  useLayoutEffect(() => {
    if (hadCachedData.current && !scrollRestored.current) {
      scrollRestored.current = true;
      const c = getProfileCache(username);
      const savedY = c?.scrollY || 0;
      if (savedY > 0) {
        requestAnimationFrame(() => window.scrollTo(0, savedY));
      }
    }
  }, [username, getProfileCache]);

  const loadProfile = async () => {
    setProfileLoading(true);
    setProfileError(null);
    setAccessDenied(false);
    try {
      const data = isOwnProfile
        ? await profileApi.getMyProfile()
        : await profileApi.getPublicProfile(username);
      setProfile(data);
    } catch (err) {
      setProfileError(err.message || "Failed to load profile");
    } finally {
      setProfileLoading(false);
    }
  };

  // Load posts
  const loadMorePosts = useCallback(
    async (reset = false) => {
      if (postsLoading) return;
      setPostsLoading(true);
      try {
        const cursorToUse = reset ? null : cursor;
        let result;
        if (isOwnProfile) {
          result = await postsApi.getMyPosts(20, cursorToUse);
        } else {
          result = await postsApi.getUserPosts(username, 20, cursorToUse);
        }
        const newItems = result?.data || [];
        const nextCursor = result?.nextCursor || null;
        setItems((prev) => (reset ? newItems : [...prev, ...newItems]));
        setCursor(nextCursor);
        setHasMore(!!nextCursor);
      } catch (err) {
        if (err.status === 403) {
          setAccessDenied(true);
        }
      } finally {
        setPostsLoading(false);
        setInitialLoad(false);
      }
    },
    [cursor, postsLoading, username, isOwnProfile],
  );

  // Initial post load only if no cached data
  useEffect(() => {
    if (!hadCachedData.current) {
      loadMorePosts(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  // Infinite scroll observer
  const lastElementRef = useCallback(
    (node) => {
      if (postsLoading) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !postsLoading) {
            loadMorePosts();
          }
        },
        { threshold: 0.1 },
      );
      if (node) observerRef.current.observe(node);
    },
    [postsLoading, hasMore, loadMorePosts],
  );

  const refresh = useCallback(async () => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
    setInitialLoad(true);
    setPostsLoading(true);
    try {
      let result;
      if (isOwnProfile) {
        result = await postsApi.getMyPosts(20, null);
      } else {
        result = await postsApi.getUserPosts(username, 20, null);
      }
      const newItems = result?.data || [];
      const nextCursor = result?.nextCursor || null;
      setItems(newItems);
      setCursor(nextCursor);
      setHasMore(!!nextCursor);
    } catch (err) {
      if (err.status === 403) setAccessDenied(true);
    } finally {
      setPostsLoading(false);
      setInitialLoad(false);
    }
  }, [username, isOwnProfile]);

  const handleDelete = (postId) => {
    setItems((prev) => prev.filter((p) => p.id !== postId));
    setSelectedPost(null);
  };

  const openPost = (post) => {
    setSelectedPost(post);
    setOverlayLiked(post.likedByViewer || false);
    setOverlayLikeCount(post.likeCount || 0);
  };

  const handleOverlayLike = async () => {
    if (!selectedPost) return;
    const wasLiked = overlayLiked;
    setOverlayLiked(!wasLiked);
    setOverlayLikeCount((c) => (wasLiked ? Math.max(0, c - 1) : c + 1));
    try {
      if (wasLiked) {
        await postsApi.unlikePost(selectedPost.id);
      } else {
        await postsApi.likePost(selectedPost.id);
      }
      // Sync back to grid item
      setItems((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id
            ? {
                ...p,
                likedByViewer: !wasLiked,
                likeCount: wasLiked
                  ? Math.max(0, (p.likeCount || 0) - 1)
                  : (p.likeCount || 0) + 1,
              }
            : p,
        ),
      );
    } catch (err) {
      if (err.code === "ALREADY_LIKED") {
        setOverlayLiked(true);
        if (!wasLiked) setOverlayLikeCount((c) => Math.max(0, c - 1));
      } else if (err.code === "NOT_LIKED") {
        setOverlayLiked(false);
        if (wasLiked) setOverlayLikeCount((c) => c + 1);
      } else {
        setOverlayLiked(wasLiked);
        setOverlayLikeCount((c) => (wasLiked ? c + 1 : Math.max(0, c - 1)));
      }
    }
  };

  if (profileLoading) return <Loader />;
  if (profileError)
    return <ErrorMessage message={profileError} onRetry={loadProfile} />;
  if (!profile) return null;

  const handleRefresh = async () => {
    await loadProfile();
    await refresh();
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <style>{`
        @media (max-width: 735px) {
          .post-overlay-content { flex-direction: column !important; max-height: 90vh !important; overflow-y: auto !important; }
          .post-overlay-image { max-height: 45vh !important; min-height: 180px !important; flex: 0 0 auto !important; overflow: hidden !important; }
          .post-overlay-image img { width: 100% !important; height: 100% !important; object-fit: contain !important; max-height: 45vh !important; }
          .post-overlay-details { max-width: 100% !important; min-width: 0 !important; flex: 1 1 auto !important; border-left: none !important; border-top: 1px solid #efefef !important; overflow-y: auto !important; }
          .post-overlay-nav { display: none !important; }
        }
      `}</style>
      <div>
        <ProfileHeader
          profile={profile}
          isOwnProfile={isOwnProfile}
          onProfileUpdate={(updated) => setProfile({ ...profile, ...updated })}
        />

        <div style={styles.container}>
          <div style={styles.tabs}>
            <button style={styles.tab(true)}>
              <Icon name="grid" size={12} /> Posts
            </button>
          </div>

          {accessDenied ? (
            <div style={styles.forbidden}>
              <div style={styles.forbiddenIcon}>🔒</div>
              <h3>This Account is Private</h3>
              <p style={{ marginTop: 8, fontSize: 14 }}>
                Follow this account to see their posts.
              </p>
            </div>
          ) : initialLoad && postsLoading ? (
            <Loader />
          ) : items.length === 0 ? (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>
                <Icon name="camera" size={28} />
              </div>
              <h2 style={styles.emptyTitle}>
                {isOwnProfile ? "Share Photos" : "No Posts Yet"}
              </h2>
              {isOwnProfile && (
                <p style={{ color: "#8e8e8e" }}>
                  When you share photos, they'll appear here.
                </p>
              )}
            </div>
          ) : (
            <div style={styles.grid}>
              {items.map((post, i) => (
                <div
                  key={post.id || i}
                  ref={i === items.length - 1 ? lastElementRef : null}
                  style={styles.gridItem}
                  onClick={() => openPost(post)}
                  onMouseEnter={(e) => {
                    const overlay =
                      e.currentTarget.querySelector("[data-overlay]");
                    if (overlay) overlay.style.opacity = 1;
                  }}
                  onMouseLeave={(e) => {
                    const overlay =
                      e.currentTarget.querySelector("[data-overlay]");
                    if (overlay) overlay.style.opacity = 0;
                  }}
                >
                  <img
                    src={post.mediaUrl}
                    alt={post.caption || ""}
                    style={styles.gridImage}
                    onError={(e) => {
                      e.target.style.opacity = 0.3;
                    }}
                  />
                  <div data-overlay style={styles.gridOverlay}>
                    <span style={styles.overlayStat}>
                      ❤️ {post.likeCount || 0}
                    </span>
                    <span style={styles.overlayStat}>
                      💬 {post.commentCount || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {postsLoading && !initialLoad && <Loader size={20} />}
        </div>

        {selectedPost && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              padding: 20,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedPost(null);
            }}
          >
            <button
              onClick={() => setSelectedPost(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                background: "none",
                border: "none",
                color: "#fff",
                fontSize: 28,
                cursor: "pointer",
                zIndex: 1001,
                lineHeight: 1,
              }}
            >
              ×
            </button>

            {/* Navigate between posts */}
            {items.findIndex((p) => p.id === selectedPost.id) > 0 && (
              <button
                className="post-overlay-nav"
                onClick={(e) => {
                  e.stopPropagation();
                  const idx = items.findIndex((p) => p.id === selectedPost.id);
                  openPost(items[idx - 1]);
                }}
                style={{
                  position: "absolute",
                  left: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(255,255,255,0.85)",
                  border: "none",
                  borderRadius: "50%",
                  width: 36,
                  height: 36,
                  fontSize: 18,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1001,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                ‹
              </button>
            )}
            {items.findIndex((p) => p.id === selectedPost.id) <
              items.length - 1 && (
              <button
                className="post-overlay-nav"
                onClick={(e) => {
                  e.stopPropagation();
                  const idx = items.findIndex((p) => p.id === selectedPost.id);
                  openPost(items[idx + 1]);
                }}
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "rgba(255,255,255,0.85)",
                  border: "none",
                  borderRadius: "50%",
                  width: 36,
                  height: 36,
                  fontSize: 18,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1001,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                ›
              </button>
            )}

            <div
              className="post-overlay-content"
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                borderRadius: 8,
                overflow: "hidden",
                display: "flex",
                maxWidth: 950,
                maxHeight: "90vh",
                width: "100%",
              }}
            >
              {/* Left – Image (desktop side-by-side) */}
              <div
                className="post-overlay-image"
                style={{
                  flex: "1 1 55%",
                  background: "#000",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 300,
                  maxHeight: "90vh",
                }}
              >
                <img
                  src={selectedPost.mediaUrl}
                  alt={selectedPost.caption || "Post"}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "90vh",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>

              {/* Right – Details panel */}
              <div
                className="post-overlay-details"
                style={{
                  flex: "1 1 45%",
                  display: "flex",
                  flexDirection: "column",
                  maxWidth: 400,
                  minWidth: 300,
                  borderLeft: "1px solid #efefef",
                }}
              >
                {/* Post header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "14px 16px",
                    borderBottom: "1px solid #efefef",
                  }}
                >
                  <Link
                    to={`/profile/${selectedPost.authorUsername}`}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      flex: 1,
                    }}
                    onClick={() => setSelectedPost(null)}
                  >
                    <Avatar
                      src={selectedPost.authorAvatarUrl}
                      alt={selectedPost.authorUsername}
                      size={32}
                    />
                    <span style={{ fontWeight: 600, fontSize: 14 }}>
                      {selectedPost.authorUsername}
                    </span>
                  </Link>
                  {selectedPost.canDelete && (
                    <button
                      onClick={async () => {
                        if (window.confirm("Delete this post?")) {
                          try {
                            await postsApi.deletePost(selectedPost.id);
                            handleDelete(selectedPost.id);
                          } catch {}
                        }
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#ed4956",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>

                {/* Caption + Comments area */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "16px",
                  }}
                >
                  {selectedPost.caption && (
                    <div
                      style={{
                        marginBottom: 16,
                        fontSize: 14,
                        lineHeight: 1.5,
                      }}
                    >
                      <Link
                        to={`/profile/${selectedPost.authorUsername}`}
                        style={{
                          fontWeight: 600,
                          marginRight: 6,
                          textDecoration: "none",
                          color: "#262626",
                        }}
                        onClick={() => setSelectedPost(null)}
                      >
                        {selectedPost.authorUsername}
                      </Link>
                      {selectedPost.caption}
                    </div>
                  )}
                  <CommentSection postId={selectedPost.id} />
                </div>

                {/* Like actions + time footer */}
                <div
                  style={{
                    borderTop: "1px solid #efefef",
                    padding: "8px 16px 12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 8,
                    }}
                  >
                    <button
                      onClick={handleOverlayLike}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 4,
                        display: "flex",
                        alignItems: "center",
                        transition: "transform 0.15s ease",
                      }}
                      onMouseDown={(e) => {
                        e.currentTarget.style.transform = "scale(0.85)";
                      }}
                      onMouseUp={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                    >
                      <Icon
                        name={overlayLiked ? "heartFilled" : "heart"}
                        size={24}
                      />
                    </button>
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 4,
                        display: "flex",
                        alignItems: "center",
                      }}
                      onClick={() => {
                        /* comment section is already visible above */
                      }}
                    >
                      <Icon name="comment" size={24} />
                    </button>
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      marginBottom: 4,
                    }}
                  >
                    {overlayLikeCount.toLocaleString()}{" "}
                    {overlayLikeCount === 1 ? "like" : "likes"}
                  </div>
                  <div
                    style={{
                      color: "#8e8e8e",
                      fontSize: 11,
                      letterSpacing: 0.2,
                    }}
                  >
                    {timeAgo(selectedPost.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
