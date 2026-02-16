import React, { useCallback, useState } from "react";
import { feedApi } from "../api/feed";
import useInfiniteScroll from "../hooks/useInfiniteScroll";
import PostCard from "../components/Post/PostCard";
import StoryBar from "../components/Story/StoryBar";
import PullToRefresh from "../components/Common/PullToRefresh";
import Loader from "../components/Common/Loader";
import ErrorMessage from "../components/Common/ErrorMessage";
import { useAuth } from "../context/AuthContext";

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

  const fetchFn = useCallback(async (cursor) => {
    const res = await feedApi.getPostFeed(20, cursor);
    return res;
  }, []);

  const {
    items,
    setItems,
    loading,
    error,
    hasMore,
    lastElementRef,
    initialLoad,
    refresh,
  } = useInfiniteScroll(fetchFn, []);

  const handlePostSeen = async (feedPostId) => {
    try {
      await feedApi.markPostSeen(feedPostId);
    } catch {}
  };

  const handleDelete = (postId) => {
    setItems((prev) =>
      prev.filter((item) => {
        const p = item.post || item;
        return p.id !== postId;
      }),
    );
  };

  return (
    <PullToRefresh onRefresh={refresh}>
      <div style={styles.container}>
        <StoryBar />

        {initialLoad && loading ? (
          <Loader />
        ) : error ? (
          <ErrorMessage message={error} onRetry={refresh} />
        ) : items.length === 0 ? (
          <div style={styles.welcome}>
            <div style={styles.welcomeTitle}>
              Welcome to Snappit, {user?.name || user?.username}!
            </div>
            <p style={styles.welcomeText}>
              Follow people to see their posts and stories in your feed.
              <br />
              Or create your first post using the + button.
            </p>
          </div>
        ) : (
          items.map((item, i) => {
            const post = item.post || item;
            return (
              <div
                key={post.id || i}
                ref={i === items.length - 1 ? lastElementRef : null}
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
