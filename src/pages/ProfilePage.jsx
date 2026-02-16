import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { profileApi } from "../api/profile";
import { postsApi } from "../api/posts";
import { useAuth } from "../context/AuthContext";
import useInfiniteScroll from "../hooks/useInfiniteScroll";
import ProfileHeader from "../components/Profile/ProfileHeader";
import PostCard from "../components/Post/PostCard";
import Modal from "../components/Common/Modal";
import PullToRefresh from "../components/Common/PullToRefresh";
import Loader from "../components/Common/Loader";
import ErrorMessage from "../components/Common/ErrorMessage";
import Icon from "../components/Common/Icon";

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
    cursor: "pointer",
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
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const isOwnProfile = user?.username === username;

  useEffect(() => {
    loadProfile();
  }, [username]);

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

  const fetchPosts = useCallback(
    async (cursor) => {
      try {
        if (isOwnProfile) {
          return await postsApi.getMyPosts(20, cursor);
        }
        return await postsApi.getUserPosts(username, 20, cursor);
      } catch (err) {
        if (err.status === 403) {
          setAccessDenied(true);
          return { data: [], nextCursor: null };
        }
        throw err;
      }
    },
    [username, isOwnProfile],
  );

  const {
    items,
    setItems,
    loading: postsLoading,
    hasMore,
    lastElementRef,
    initialLoad,
  } = useInfiniteScroll(fetchPosts, [username]);

  const handleDelete = (postId) => {
    setItems((prev) => prev.filter((p) => p.id !== postId));
    setSelectedPost(null);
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
                  onClick={() => setSelectedPost(post)}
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
          <Modal
            isOpen
            onClose={() => setSelectedPost(null)}
            maxWidth={900}
            noPadding
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: 16,
              }}
            >
              <PostCard post={selectedPost} onDelete={handleDelete} />
            </div>
          </Modal>
        )}
      </div>
    </PullToRefresh>
  );
}
