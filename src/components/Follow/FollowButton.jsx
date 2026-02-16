import React, { useState, useEffect } from "react";
import { followApi } from "../../api/follow";

const styles = {
  follow: {
    padding: "7px 20px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "none",
    background: "#0095f6",
    color: "#fff",
    transition: "background 0.2s",
    whiteSpace: "nowrap",
  },
  following: {
    padding: "7px 20px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid #dbdbdb",
    background: "#fff",
    color: "#262626",
    transition: "all 0.2s",
    whiteSpace: "nowrap",
  },
  requested: {
    padding: "7px 20px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid #dbdbdb",
    background: "#fafafa",
    color: "#8e8e8e",
    whiteSpace: "nowrap",
  },
};

export default function FollowButton({
  username,
  isFollowing: initialFollowing,
  onFollowChange,
}) {
  const [status, setStatus] = useState(initialFollowing ? "following" : "none");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStatus(initialFollowing ? "following" : "none");
  }, [initialFollowing]);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (status === "following") {
        await followApi.unfollow(username);
        setStatus("none");
        onFollowChange?.(false);
      } else if (status === "requested") {
        await followApi.unfollow(username);
        setStatus("none");
        onFollowChange?.(false);
      } else {
        const res = await followApi.follow(username);
        if (res?.message === "FOLLOW_REQUEST_SENT") {
          setStatus("requested");
        } else {
          setStatus("following");
        }
        onFollowChange?.(true);
      }
    } catch (err) {
      if (err.code === "ALREADY_FOLLOWING") {
        setStatus("following");
      } else if (err.code === "REQUEST_ALREADY_SENT") {
        setStatus("requested");
      }
    } finally {
      setLoading(false);
    }
  };

  const btnStyle =
    status === "following"
      ? styles.following
      : status === "requested"
        ? styles.requested
        : styles.follow;
  const label =
    status === "following"
      ? "Following"
      : status === "requested"
        ? "Requested"
        : "Follow";

  return (
    <button
      style={{ ...btnStyle, opacity: loading ? 0.6 : 1 }}
      onClick={handleClick}
      disabled={loading}
      onMouseEnter={(e) => {
        if (status === "following") {
          e.target.style.background = "#ed4956";
          e.target.style.color = "#fff";
          e.target.style.borderColor = "#ed4956";
          e.target.innerText = "Unfollow";
        }
      }}
      onMouseLeave={(e) => {
        if (status === "following") {
          e.target.style.background = "#fff";
          e.target.style.color = "#262626";
          e.target.style.borderColor = "#dbdbdb";
          e.target.innerText = "Following";
        }
      }}
    >
      {loading ? "..." : label}
    </button>
  );
}
