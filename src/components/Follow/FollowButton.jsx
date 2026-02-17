import React, { useState, useEffect } from "react";
import { followApi } from "../../api/follow";

const sizeMap = {
  default: { padding: "7px 20px", borderRadius: 8, fontSize: 14 },
  small: { padding: "5px 14px", borderRadius: 8, fontSize: 13 },
};

const baseFollow = {
  fontWeight: 600,
  cursor: "pointer",
  border: "none",
  background: "#ae1536",
  color: "#fff",
  transition: "background 0.2s",
  whiteSpace: "nowrap",
};

const baseFollowing = {
  fontWeight: 600,
  cursor: "pointer",
  border: "1px solid #dbdbdb",
  background: "#fff",
  color: "#262626",
  transition: "all 0.2s",
  whiteSpace: "nowrap",
};

const baseRequested = {
  fontWeight: 600,
  cursor: "pointer",
  border: "1px solid #dbdbdb",
  background: "#fafafa",
  color: "#8e8e8e",
  whiteSpace: "nowrap",
};

export default function FollowButton({
  username,
  isFollowing: initialFollowing,
  initialStatus,
  onFollowChange,
  fullWidth,
  size = "default",
  followLabel = "Follow",
}) {
  const deriveStatus = () => {
    if (initialStatus === "pending" || initialStatus === "requested")
      return "requested";
    if (initialStatus === "approved" || initialFollowing) return "following";
    return "none";
  };
  const [status, setStatus] = useState(deriveStatus);
  const [loading, setLoading] = useState(false);
  const sz = sizeMap[size] || sizeMap.default;

  useEffect(() => {
    setStatus(deriveStatus());
  }, [initialFollowing, initialStatus]);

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
      ? { ...baseFollowing, ...sz }
      : status === "requested"
        ? { ...baseRequested, ...sz }
        : { ...baseFollow, ...sz };
  const label =
    status === "following"
      ? "Following"
      : status === "requested"
        ? "Requested"
        : followLabel;

  return (
    <button
      style={{
        ...btnStyle,
        opacity: loading ? 0.6 : 1,
        ...(fullWidth ? { width: "100%" } : {}),
      }}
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
