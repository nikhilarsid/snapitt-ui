import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { commentsApi } from "../../api/comments";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Common/Avatar";
import Loader from "../Common/Loader";

const styles = {
  container: {
    maxHeight: 400,
    overflowY: "auto",
    padding: "0 16px",
  },
  comment: {
    display: "flex",
    gap: 12,
    padding: "12px 0",
    borderBottom: "1px solid #f5f5f5",
  },
  commentBody: {
    flex: 1,
    minWidth: 0,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 1.5,
    wordBreak: "break-word",
  },
  commentUser: {
    fontWeight: 600,
    marginRight: 6,
    textDecoration: "none",
    color: "#262626",
  },
  commentMeta: {
    display: "flex",
    gap: 12,
    marginTop: 4,
    fontSize: 12,
    color: "#8e8e8e",
  },
  replyBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    color: "#8e8e8e",
    fontSize: 12,
    padding: 0,
  },
  deleteBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#ed4956",
    fontSize: 12,
    padding: 0,
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 16px",
    borderTop: "1px solid #efefef",
  },
  input: {
    flex: 1,
    border: "none",
    outline: "none",
    fontSize: 14,
    padding: "8px 0",
    background: "transparent",
  },
  submitBtn: {
    background: "none",
    border: "none",
    color: "#ae1536",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    padding: 0,
    opacity: 1,
  },
  submitDisabled: {
    opacity: 0.4,
    cursor: "default",
  },
  repliesToggle: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
    color: "#8e8e8e",
    padding: "4px 0",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  repliesContainer: {
    marginLeft: 44,
  },
  empty: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: "24px 0",
    fontSize: 14,
  },
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const MAX_REPLY_DEPTH = 3;

function CommentItem({
  comment,
  postId,
  onReply,
  onDelete,
  depth = 0,
  injectedReplies = [],
}) {
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyCursor, setReplyCursor] = useState(null);
  const [hasMoreReplies, setHasMoreReplies] = useState(false);
  const [localReplyCount, setLocalReplyCount] = useState(
    comment.replyCount || 0,
  );

  // When new injected replies arrive, auto-expand and merge them
  useEffect(() => {
    if (injectedReplies.length > 0) {
      setShowReplies(true);
      setReplies((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const newOnes = injectedReplies.filter((r) => !existingIds.has(r.id));
        return [...newOnes, ...prev];
      });
    }
  }, [injectedReplies]);

  const loadReplies = async (cursor = null) => {
    setLoadingReplies(true);
    try {
      const res = await commentsApi.getReplies(postId, comment.id, 10, cursor);
      const data = res?.data || [];
      setReplies((prev) => (cursor ? [...prev, ...data] : data));
      setReplyCursor(res?.nextCursor || null);
      setHasMoreReplies(data.length > 0 && !!res?.nextCursor);
    } catch {
    } finally {
      setLoadingReplies(false);
    }
  };

  const toggleReplies = () => {
    if (!showReplies && replies.length === 0) loadReplies();
    setShowReplies(!showReplies);
  };

  const handleDeleteReply = async (replyId) => {
    try {
      await commentsApi.deleteComment(replyId);
      setReplies((prev) => prev.filter((r) => r.id !== replyId));
      setLocalReplyCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const avatarSize = depth === 0 ? 32 : depth === 1 ? 28 : 24;
  const canReply = depth < MAX_REPLY_DEPTH;
  const canShowReplies =
    (localReplyCount > 0 || replies.length > 0) && depth < MAX_REPLY_DEPTH;
  const indentLeft = depth === 0 ? 0 : depth === 1 ? 44 : 32;

  return (
    <div>
      <div style={styles.comment}>
        <Link to={`/profile/${comment.authorUsername}`}>
          <Avatar
            src={comment.authorAvatarUrl}
            alt={comment.authorUsername}
            size={avatarSize}
          />
        </Link>
        <div style={styles.commentBody}>
          <div style={{ ...styles.commentText, fontSize: depth > 0 ? 13 : 14 }}>
            <Link
              to={`/profile/${comment.authorUsername}`}
              style={styles.commentUser}
            >
              {comment.authorUsername}
            </Link>
            {comment.text}
          </div>
          <div style={styles.commentMeta}>
            <span>{timeAgo(comment.createdAt)}</span>
            {canShowReplies && (
              <button style={styles.replyBtn} onClick={toggleReplies}>
                {showReplies
                  ? "Hide replies"
                  : `View ${localReplyCount - 1} ${localReplyCount - 1 === 1 ? "reply" : "replies"}`}
              </button>
            )}
            {canReply && (
              <button style={styles.replyBtn} onClick={() => onReply(comment)}>
                Reply
              </button>
            )}
            {comment.canDelete && (
              <button
                style={styles.deleteBtn}
                onClick={() => onDelete(comment.id)}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {showReplies && (
        <div style={{ marginLeft: indentLeft || 44 }}>
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              onReply={onReply}
              onDelete={handleDeleteReply}
              depth={depth + 1}
            />
          ))}
          {loadingReplies && <Loader size={20} />}
          {hasMoreReplies && !loadingReplies && (
            <button
              style={styles.repliesToggle}
              onClick={() => loadReplies(replyCursor)}
            >
              Load more replies
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [injectedRepliesMap, setInjectedRepliesMap] = useState({});

  const loadComments = useCallback(
    async (loadCursor = null) => {
      setLoading(true);
      try {
        const res = await commentsApi.getComments(postId, 20, loadCursor);
        const data = res?.data || [];
        setComments((prev) => (loadCursor ? [...prev, ...data] : data));
        setCursor(res?.nextCursor || null);
        setHasMore(data.length > 0 && !!res?.nextCursor);
      } catch {
      } finally {
        setLoading(false);
      }
    },
    [postId],
  );

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async () => {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const payload = { text: text.trim() };
      if (replyTo) payload.parentCommentId = replyTo.id;
      const newComment = await commentsApi.createComment(postId, payload);
      if (replyTo) {
        // Find the top-level parent to inject the reply into
        const topParentId = replyTo.parentCommentId || replyTo.id;
        // Enrich reply with current user info
        const enrichedReply = {
          ...newComment,
          authorUsername: newComment.authorUsername || user?.username,
          authorAvatarUrl: newComment.authorAvatarUrl || user?.avatarUrl,
        };
        setInjectedRepliesMap((prev) => ({
          ...prev,
          [topParentId]: [...(prev[topParentId] || []), enrichedReply],
        }));
        // Update replyCount on the top-level comment
        setComments((prev) =>
          prev.map((c) =>
            c.id === topParentId
              ? { ...c, replyCount: (c.replyCount || 0) + 1 }
              : c,
          ),
        );
      } else {
        setComments((prev) => [newComment, ...prev]);
      }
      setText("");
      setReplyTo(null);
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentsApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {}
  };

  const handleReply = (comment) => {
    setReplyTo(comment);
    setText(`@${comment.authorUsername} `);
  };

  return (
    <div>
      <div style={styles.container}>
        {loading && comments.length === 0 ? (
          <Loader size={24} />
        ) : comments.length === 0 ? (
          <p style={styles.empty}>No comments yet. Be the first!</p>
        ) : (
          <>
            {comments.map((c) => (
              <CommentItem
                key={c.id}
                comment={c}
                postId={postId}
                onReply={handleReply}
                onDelete={handleDelete}
                injectedReplies={injectedRepliesMap[c.id] || []}
              />
            ))}
            {hasMore && (
              <button
                style={styles.repliesToggle}
                onClick={() => loadComments(cursor)}
              >
                Load more comments
              </button>
            )}
            {loading && <Loader size={20} />}
          </>
        )}
      </div>

      <div style={styles.inputRow}>
        <Avatar src={user?.avatarUrl} alt={user?.username} size={28} />
        <input
          style={styles.input}
          placeholder={
            replyTo
              ? `Reply to @${replyTo.authorUsername}...`
              : "Add a comment..."
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        {replyTo && (
          <button
            style={{ ...styles.deleteBtn, fontSize: 12 }}
            onClick={() => {
              setReplyTo(null);
              setText("");
            }}
          >
            ✕
          </button>
        )}
        <button
          style={{
            ...styles.submitBtn,
            ...(!text.trim() || submitting ? styles.submitDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={!text.trim() || submitting}
        >
          Post
        </button>
      </div>
    </div>
  );
}
