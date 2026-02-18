import React, { useState, useEffect } from "react";
import { feedApi } from "../../api/feed";
import { storiesApi } from "../../api/stories";
import { useAuth } from "../../context/AuthContext";
import { useFeedCache } from "../../context/FeedCacheContext";
import Avatar from "../Common/Avatar";
import CreateStory from "./CreateStory";
import StoryViewer from "./StoryViewer";

const styles = {
  container: {
    display: "flex",
    gap: 16,
    padding: "16px 8px",
    overflowX: "auto",
    background: "#fff",
    border: "1px solid #dbdbdb",
    borderRadius: 12,
    marginBottom: 16,
    maxWidth: 470,
    width: "100%",
    scrollbarWidth: "none",
  },
  item: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
    minWidth: 66,
  },
  label: {
    fontSize: 12,
    color: "#262626",
    maxWidth: 66,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    textAlign: "center",
  },
  addBtn: {
    position: "relative",
  },
  addIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    background: "#ae1536",
    color: "#fff",
    width: 18,
    height: 18,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 700,
    border: "2px solid #fff",
    lineHeight: 1,
  },
};

export default function StoryBar() {
  const { user } = useAuth();
  const { getCache, updateCache } = useFeedCache();
  const cache = getCache();

  // null = still loading (don't show + icon yet), false/true = resolved
  const [stories, setStories] = useState(cache.stories || []);
  const [hasOwnStory, setHasOwnStory] = useState(cache.hasOwnStory);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [viewingStoryUser, setViewingStoryUser] = useState(null);

  useEffect(() => {
    // Only fetch if not already cached
    if (cache.stories === null) {
      loadStories();
    }

    const handler = () => loadStories();
    window.addEventListener("snappit:story-created", handler);
    return () => window.removeEventListener("snappit:story-created", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadStories = async () => {
    try {
      const res = await feedApi.getStoryFeed(20);
      const storyList = res?.data || [];
      setStories(storyList);

      let ownInFeed = storyList.some(
        (s) => s.creatorUsername === user?.username,
      );
      if (!ownInFeed && user?.username) {
        try {
          const myStories = await storiesApi.getMyStories(1);
          const myList = myStories?.data || [];
          ownInFeed = myList.length > 0;
        } catch {}
      }
      setHasOwnStory(ownInFeed);

      // Persist to cache
      updateCache({ stories: storyList, hasOwnStory: ownInFeed });
    } catch {}
  };

  const handleOwnStoryClick = () => {
    if (hasOwnStory) {
      setViewingStoryUser(user?.username);
    } else {
      setShowCreateStory(true);
    }
  };

  const handleStoryClose = () => {
    setViewingStoryUser(null);
    // Mark stories seen locally
    if (viewingStoryUser) {
      setStories((prev) =>
        prev.map((s) =>
          s.creatorUsername === viewingStoryUser ? { ...s, seen: true } : s,
        ),
      );
    }
  };

  // While hasOwnStory is null (loading), don't show the + icon
  const showAddIcon = hasOwnStory === false;

  return (
    <>
      <div style={styles.container}>
        <div style={styles.item} onClick={handleOwnStoryClick}>
          <div style={styles.addBtn}>
            <Avatar
              src={user?.avatarUrl}
              alt={user?.username}
              size={56}
              hasStory={hasOwnStory === true}
              storySeen={true}
              isOwnStory={true}
            />
            {showAddIcon && <div style={styles.addIcon}>+</div>}
          </div>
          <span style={styles.label}>Your story</span>
        </div>

        {stories.map((s) => {
          if (s.creatorUsername === user?.username) return null;
          return (
            <div
              key={s.feedStoryId || s.creatorUsername}
              style={styles.item}
              onClick={async () => {
                try {
                  await feedApi.markStorySeen(s.feedStoryId);
                } catch {}
                setViewingStoryUser(s.creatorUsername);
              }}
            >
              <Avatar
                alt={s.creatorUsername}
                src={s.creatorAvatarUrl}
                size={56}
                hasStory
                storySeen={s.seen}
              />
              <span style={styles.label}>{s.creatorUsername}</span>
            </div>
          );
        })}
      </div>

      {showCreateStory && (
        <CreateStory
          onClose={() => {
            setShowCreateStory(false);
            loadStories();
          }}
        />
      )}

      {viewingStoryUser && (
        <StoryViewer username={viewingStoryUser} onClose={handleStoryClose} />
      )}
    </>
  );
}
