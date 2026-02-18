import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { storiesApi } from "../../api/stories";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../Common/Avatar";
import Icon from "../Common/Icon";
import Loader from "../Common/Loader";
import CreateStory from "./CreateStory";
import { timeAgoShort } from "../../utils/timeAgo";

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "#1a1a2e",
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    position: "relative",
    width: "100%",
    maxWidth: 420,
    maxHeight: "100vh",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "16px",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    background: "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 100%)",
  },
  username: {
    color: "#fff",
    fontWeight: 600,
    fontSize: 14,
    flex: 1,
  },
  time: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },
  closeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#fff",
    padding: 4,
    display: "flex",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#fff",
    padding: 4,
    display: "flex",
  },
  image: {
    width: "100%",
    height: "80vh",
    objectFit: "contain",
    borderRadius: 12,
    background: "#000",
  },
  progressBar: {
    display: "flex",
    gap: 4,
    padding: "8px 16px",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 11,
  },
  progressSegment: () => ({
    flex: 1,
    height: 3,
    borderRadius: 2,
    background: "rgba(255,255,255,0.3)",
    overflow: "hidden",
    position: "relative",
  }),
  progressFill: (active, done) => ({
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    borderRadius: 2,
    background: "rgba(255,255,255,0.9)",
    width: done ? "100%" : active ? "100%" : "0%",
    animation: active ? "storyProgress 5s linear forwards" : "none",
  }),
  navArea: {
    position: "absolute",
    top: 80,
    bottom: 60,
    width: "30%",
    cursor: "pointer",
    zIndex: 5,
  },
  empty: {
    color: "#fff",
    textAlign: "center",
    padding: 40,
    fontSize: 16,
  },
};

/**
 * StoryViewer — works both as a modal (when username + onClose props are given)
 * and as a routed page (when mounted via /stories/:username route).
 */
export default function StoryViewer({
  username: usernameProp,
  onClose: onCloseProp,
}) {
  const params = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Prefer props (modal mode), fall back to route params
  const username = usernameProp || params.username;
  const isModal = !!onCloseProp;
  const close = useCallback(() => {
    if (isModal) onCloseProp();
    else navigate(-1);
  }, [isModal, onCloseProp, navigate]);

  const [stories, setStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showCreateStory, setShowCreateStory] = useState(false);

  useEffect(() => {
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const loadStories = async () => {
    setLoading(true);
    setCurrentIndex(0);
    try {
      const res = await storiesApi.getUserStories(username, 50);
      setStories(res?.data || []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const goNext = useCallback(() => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      close();
    }
  }, [currentIndex, stories.length, close]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  }, [currentIndex]);

  const handleDelete = async () => {
    if (!stories[currentIndex] || deleting) return;
    setDeleting(true);
    try {
      await storiesApi.deleteStory(stories[currentIndex].id);
      const updated = stories.filter((_, i) => i !== currentIndex);
      setStories(updated);
      if (updated.length === 0) close();
      else if (currentIndex >= updated.length)
        setCurrentIndex(updated.length - 1);
    } catch {
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(goNext, 5000);
    return () => clearTimeout(timer);
  }, [currentIndex, goNext]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev, close]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const current = stories[currentIndex];

  return (
    <div style={styles.overlay}>
      {loading ? (
        <Loader size={40} />
      ) : stories.length === 0 ? (
        username === user?.username ? (
          <>
            {!showCreateStory ? (
              <div style={{ textAlign: "center" }}>
                <p style={styles.empty}>You have no active stories</p>
                <button
                  style={{
                    padding: "10px 24px",
                    borderRadius: 8,
                    border: "none",
                    background: "#ae1536",
                    color: "#fff",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    marginTop: 8,
                  }}
                  onClick={() => setShowCreateStory(true)}
                >
                  Add Story
                </button>
                <div style={{ marginTop: 16 }}>
                  <button style={styles.closeBtn} onClick={close}>
                    <Icon name="x" size={28} />
                  </button>
                </div>
              </div>
            ) : (
              <CreateStory
                onClose={() => {
                  setShowCreateStory(false);
                  close();
                }}
              />
            )}
          </>
        ) : (
          <div>
            <p style={styles.empty}>No stories available</p>
            <button style={styles.closeBtn} onClick={close}>
              <Icon name="x" size={28} />
            </button>
          </div>
        )
      ) : (
        <div style={styles.container}>
          <style>{`
            @keyframes storyProgress {
              from { width: 0%; }
              to { width: 100%; }
            }
          `}</style>
          <div style={styles.progressBar}>
            {stories.map((_, i) => (
              <div
                key={i}
                style={styles.progressSegment(
                  i === currentIndex,
                  i < currentIndex,
                )}
              >
                <div
                  key={`fill-${i}-${currentIndex}`}
                  style={styles.progressFill(
                    i === currentIndex,
                    i < currentIndex,
                  )}
                />
              </div>
            ))}
          </div>

          <div style={styles.header}>
            <Avatar
              src={current?.authorAvatarUrl || ""}
              alt={current?.authorUsername}
              size={32}
            />
            <span style={styles.username}>{current?.authorUsername}</span>
            <span style={styles.time}>{timeAgoShort(current?.createdAt)}</span>
            {current?.canDelete && (
              <button
                style={styles.deleteBtn}
                onClick={handleDelete}
                disabled={deleting}
              >
                <Icon name="trash" size={20} />
              </button>
            )}
            <button style={styles.closeBtn} onClick={close}>
              <Icon name="x" size={24} />
            </button>
          </div>

          {/\.(mp4|webm|mov|ogg)($|\?)/i.test(current?.mediaUrl) ? (
            <video
              key={current?.id}
              src={current?.mediaUrl}
              style={styles.image}
              autoPlay
              playsInline
              muted
            />
          ) : (
            <img src={current?.mediaUrl} alt="Story" style={styles.image} />
          )}

          <div style={{ ...styles.navArea, left: 0 }} onClick={goPrev} />
          <div style={{ ...styles.navArea, right: 0 }} onClick={goNext} />
        </div>
      )}
    </div>
  );
}
