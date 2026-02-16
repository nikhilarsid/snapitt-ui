import React, { useCallback } from "react";
import { Link } from "react-router-dom";
import { notificationsApi } from "../../api/notifications";
import useInfiniteScroll from "../../hooks/useInfiniteScroll";
import Avatar from "../Common/Avatar";
import FollowButton from "../Follow/FollowButton";
import Loader from "../Common/Loader";
import ErrorMessage from "../Common/ErrorMessage";

const styles = {
  list: {
    maxWidth: 600,
    margin: "0 auto",
  },
  item: (seen) => ({
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 16px",
    background: seen ? "#fff" : "#fef5f0",
    borderBottom: "1px solid #efefef",
    transition: "background 0.2s",
  }),
  content: {
    flex: 1,
    fontSize: 14,
    lineHeight: 1.5,
  },
  actor: {
    fontWeight: 600,
    textDecoration: "none",
    color: "#262626",
  },
  time: {
    color: "#8e8e8e",
    fontSize: 12,
    marginTop: 2,
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 8,
    objectFit: "cover",
    background: "#efefef",
    flexShrink: 0,
  },
  thumbnailPlaceholder: {
    width: 48,
    height: 48,
    background: "#efefef",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    color: "#8e8e8e",
    flexShrink: 0,
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: 48,
    fontSize: 14,
  },
};

const NOTIFICATION_TEXT = {
  LIKE: "liked your post",
  COMMENT: "commented on your post",
  FOLLOW: "started following you",
  FOLLOW_REQUEST: "requested to follow you",
  FOLLOW_ACCEPTED: "accepted your follow request",
  STORY_LIKE: "liked your story",
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
  return `${Math.floor(diff / 604800)}w`;
}

export default function NotificationList() {
  const fetchFn = useCallback(async (cursor) => {
    const res = await notificationsApi.getNotifications(20, cursor);
    // Handle different response shapes from the backend
    if (res && Array.isArray(res.notifications)) {
      return { data: res.notifications, nextCursor: res.nextCursor || null };
    }
    if (res && Array.isArray(res.data)) {
      return res;
    }
    if (Array.isArray(res)) {
      return { data: res, nextCursor: null };
    }
    return res;
  }, []);

  const {
    items,
    loading,
    error,
    hasMore,
    lastElementRef,
    initialLoad,
    refresh,
  } = useInfiniteScroll(fetchFn, []);

  if (initialLoad && loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={refresh} />;

  return (
    <div style={styles.list}>
      {items.length === 0 ? (
        <p style={styles.empty}>No notifications yet</p>
      ) : (
        items.map((notif, i) => (
          <div
            key={notif.id || i}
            ref={i === items.length - 1 ? lastElementRef : null}
            style={styles.item(notif.seen || notif.read)}
          >
            <Link
              to={`/profile/${notif.actorUsername || notif.senderUsername || ""}`}
            >
              <Avatar
                src={notif.actorAvatarUrl || notif.senderAvatarUrl}
                alt={notif.actorUsername || notif.senderUsername || ""}
                size={44}
              />
            </Link>
            <div style={styles.content}>
              <div>
                <Link
                  to={`/profile/${notif.actorUsername || notif.senderUsername || ""}`}
                  style={styles.actor}
                >
                  {notif.actorUsername || notif.senderUsername || "Someone"}
                </Link>{" "}
                {NOTIFICATION_TEXT[notif.type] ||
                  notif.message ||
                  notif.type?.toLowerCase?.() ||
                  ""}
              </div>
              <div style={styles.time}>
                {timeAgo(notif.createdAt || notif.timestamp)}
              </div>
            </div>
            {notif.type === "FOLLOW" || notif.type === "FOLLOW_ACCEPTED" ? (
              <FollowButton
                username={notif.actorUsername || notif.senderUsername}
                isFollowing={notif.viewerFollowingActor || false}
                size="small"
                followLabel="Follow back"
              />
            ) : (
              (notif.entityId || notif.referenceId) &&
              notif.type !== "FOLLOW_REQUEST" && (
                <Link to={`/post/${notif.entityId || notif.referenceId}`}>
                  {notif.postThumbnailUrl || notif.mediaUrl ? (
                    <img
                      src={notif.postThumbnailUrl || notif.mediaUrl}
                      alt="Post"
                      style={styles.thumbnail}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div style={styles.thumbnailPlaceholder}>View</div>
                  )}
                </Link>
              )
            )}
          </div>
        ))
      )}
      {loading && !initialLoad && <Loader size={20} />}
    </div>
  );
}
