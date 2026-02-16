import React, { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { postsApi } from "../../api/posts";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import CommentSection from "../Comment/CommentSection";
import Modal from "../Common/Modal";

const styles = {
  card: {
    background: "#fff",
    border: "1px solid #dbdbdb",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    maxWidth: 470,
    width: "100%",
  },
  header: {
    display: "flex",
    alignItems: "center",
    padding: "12px 16px",
    gap: 10,
  },
  username: {
    fontWeight: 600,
    fontSize: 14,
    color: "#262626",
    flex: 1,
  },
  moreBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 4,
    color: "#262626",
    display: "flex",
  },
  imageContainer: {
    width: "100%",
    position: "relative",
    background: "#000",
    minHeight: 200,
  },
  image: {
    width: "100%",
    display: "block",
    objectFit: "cover",
    maxHeight: 585,
  },
  actions: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    gap: 12,
  },
  actionBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 4,
    display: "flex",
    alignItems: "center",
    transition: "transform 0.15s ease",
  },
  spacer: {
    flex: 1,
  },
  content: {
    padding: "0 16px 12px",
  },
  likes: {
    fontWeight: 600,
    fontSize: 14,
    marginBottom: 6,
  },
  caption: {
    fontSize: 14,
    lineHeight: 1.5,
    marginBottom: 4,
  },
  captionUser: {
    fontWeight: 600,
    marginRight: 6,
  },
  viewComments: {
    color: "#8e8e8e",
    fontSize: 14,
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    marginBottom: 4,
  },
  time: {
    color: "#8e8e8e",
    fontSize: 11,
    letterSpacing: 0.2,
  },
  menuItem: {
    padding: "14px 16px",
    textAlign: "center",
    cursor: "pointer",
    fontSize: 14,
    width: "100%",
    background: "none",
    border: "none",
    borderBottom: "1px solid #efefef",
  },
  menuItemDanger: {
    color: "#ed4956",
    fontWeight: 700,
  },
  heartAnimation: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%) scale(0)",
    fontSize: 80,
    pointerEvents: "none",
    animation: "heartBurst 0.8s ease forwards",
    zIndex: 10,
  },
};

function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffSec = Math.floor((now - date) / 1000);
  if (diffSec < 5) return "Just now";
  if (diffSec < 60) return `${diffSec} seconds ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin === 1) return "1 minute ago";
  if (diffMin < 60) return `${diffMin} minutes ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr === 1) return "1 hour ago";
  if (diffHr < 24) return `${diffHr} hours ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "1 day ago";
  if (diffDay < 7) return `${diffDay} days ago`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek === 1) return "1 week ago";
  if (diffWeek < 5) return `${diffWeek} weeks ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth === 1) return "1 month ago";
  if (diffMonth < 12) return `${diffMonth} months ago`;
  const diffYear = Math.floor(diffDay / 365);
  if (diffYear === 1) return "1 year ago";
  return `${diffYear} years ago`;
}

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(post.likedByViewer || false);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showHeart, setShowHeart] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);

  const handleLike = useCallback(async () => {
    const wasLiked = liked;
    // Optimistic update
    if (wasLiked) {
      setLiked(false);
      setLikeCount((c) => Math.max(0, c - 1));
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
    }
    try {
      if (wasLiked) {
        await postsApi.unlikePost(post.id);
      } else {
        await postsApi.likePost(post.id);
      }
    } catch (err) {
      if (err.code === "ALREADY_LIKED") {
        setLiked(true);
        if (!wasLiked) setLikeCount((c) => Math.max(0, c - 1));
      } else if (err.code === "NOT_LIKED") {
        setLiked(false);
        if (wasLiked) setLikeCount((c) => c + 1);
      } else {
        // Unexpected error — revert optimistic update
        setLiked(wasLiked);
        setLikeCount((c) => (wasLiked ? c + 1 : Math.max(0, c - 1)));
      }
    }
  }, [liked, post.id]);

  const handleDoubleClick = useCallback(async () => {
    setShowHeart(true);
    setTimeout(() => setShowHeart(false), 800);
    if (!liked) {
      setLiked(true);
      setLikeCount((c) => c + 1);
      try {
        await postsApi.likePost(post.id);
      } catch (err) {
        if (err.code === "ALREADY_LIKED") {
          // Already liked — keep heart red but revert count
          setLikeCount((c) => Math.max(0, c - 1));
        } else {
          setLiked(false);
          setLikeCount((c) => Math.max(0, c - 1));
        }
      }
    }
  }, [liked, post.id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postsApi.deletePost(post.id);
      onDelete?.(post.id);
      setShowMenu(false);
    } catch {
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <style>{`@keyframes heartBurst { 0% { transform: translate(-50%,-50%) scale(0); opacity:1; } 50% { transform: translate(-50%,-50%) scale(1.2); opacity:1; } 100% { transform: translate(-50%,-50%) scale(0); opacity:0; } }`}</style>
      <article style={styles.card}>
        <div style={styles.header}>
          <Link
            to={`/profile/${post.authorUsername}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flex: 1,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Avatar
              src={post.authorAvatarUrl}
              alt={post.authorUsername}
              size={32}
            />
            <span style={styles.username}>{post.authorUsername}</span>
          </Link>
          <button style={styles.moreBtn} onClick={() => setShowMenu(true)}>
            <Icon name="moreHorizontal" size={20} />
          </button>
        </div>

        <div style={styles.imageContainer} onDoubleClick={handleDoubleClick}>
          <img
            src={post.mediaUrl}
            alt={post.caption || "Post"}
            style={styles.image}
            onError={(e) => {
              e.target.style.background = "#efefef";
              e.target.alt = "Image unavailable";
            }}
          />
          {showHeart && <span style={styles.heartAnimation}>❤️</span>}
        </div>

        <div style={styles.actions}>
          <button
            style={styles.actionBtn}
            onClick={handleLike}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = "scale(0.85)";
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Icon name={liked ? "heartFilled" : "heart"} size={24} />
          </button>
          <button
            style={styles.actionBtn}
            onClick={() => setShowComments(true)}
          >
            <Icon name="comment" size={24} />
          </button>
        </div>

        <div style={styles.content}>
          <div style={styles.likes}>
            {likeCount.toLocaleString()} {likeCount === 1 ? "like" : "likes"}
          </div>
          {post.caption && (
            <div style={styles.caption}>
              <Link
                to={`/profile/${post.authorUsername}`}
                style={styles.captionUser}
              >
                {post.authorUsername}
              </Link>
              {!captionExpanded && post.caption.length > 125 ? (
                <>
                  {post.caption.slice(0, 125).trimEnd()}…{" "}
                  <button
                    onClick={() => setCaptionExpanded(true)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#8e8e8e",
                      cursor: "pointer",
                      fontSize: 14,
                    }}
                  >
                    more
                  </button>
                </>
              ) : (
                post.caption
              )}
            </div>
          )}
          {(post.commentCount || 0) > 0 && (
            <button
              style={styles.viewComments}
              onClick={() => setShowComments(true)}
            >
              View all {post.commentCount} comments
            </button>
          )}
          <div style={styles.time}>{timeAgo(post.createdAt)}</div>
        </div>
      </article>

      <Modal
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        title="Comments"
        maxWidth={500}
        noPadding
      >
        <CommentSection postId={post.id} />
      </Modal>

      <Modal
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        maxWidth={400}
        noPadding
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          {post.canDelete && (
            <button
              style={{ ...styles.menuItem, ...styles.menuItemDanger }}
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          )}
          <button
            style={styles.menuItem}
            onClick={() => {
              navigate(`/post/${post.id}`);
              setShowMenu(false);
            }}
          >
            Go to post
          </button>
          <button
            style={styles.menuItem}
            onClick={() => {
              navigate(`/profile/${post.authorUsername}`);
              setShowMenu(false);
            }}
          >
            About this account
          </button>
          <button style={styles.menuItem} onClick={() => setShowMenu(false)}>
            Cancel
          </button>
        </div>
      </Modal>
    </>
  );
}
