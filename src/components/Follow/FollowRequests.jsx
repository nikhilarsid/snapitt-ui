import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { followApi } from "../../api/follow";
import Avatar from "../Common/Avatar";
import FollowButton from "./FollowButton";
import Loader from "../Common/Loader";

const styles = {
  container: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: 600,
    marginBottom: 16,
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 0",
    borderBottom: "1px solid #f5f5f5",
  },
  info: {
    flex: 1,
  },
  username: {
    fontWeight: 600,
    fontSize: 14,
    textDecoration: "none",
    color: "#262626",
  },
  actions: {
    display: "flex",
    gap: 8,
  },
  approveBtn: {
    padding: "6px 16px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    border: "none",
    background: "#8b3d55",
    color: "#fff",
  },
  rejectBtn: {
    padding: "6px 16px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid #dbdbdb",
    background: "#fff",
    color: "#262626",
  },
  empty: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: 24,
    fontSize: 14,
  },
};

export default function FollowRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(new Set());

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await followApi.getPendingRequests(50);
      setRequests(res?.data || []);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (username) => {
    try {
      await followApi.approve(username);
      setAccepted((prev) => new Set(prev).add(username));
    } catch {}
  };

  const handleReject = async (username) => {
    try {
      await followApi.reject(username);
      setRequests((prev) => prev.filter((r) => r.username !== username));
    } catch {}
  };

  if (loading) return <Loader size={24} />;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Follow Requests</h3>
      {requests.length === 0 ? (
        <p style={styles.empty}>No pending requests</p>
      ) : (
        requests.map((req) => (
          <div key={req.username} style={styles.item}>
            <Link to={`/profile/${req.username}`}>
              <Avatar src={req.avatarUrl} alt={req.username} size={40} />
            </Link>
            <div style={styles.info}>
              <Link to={`/profile/${req.username}`} style={styles.username}>
                {req.username}
              </Link>
            </div>
            <div style={styles.actions}>
              {accepted.has(req.username) ? (
                <FollowButton
                  username={req.username}
                  isFollowing={req.viewerFollowStatus === "approved"}
                  initialStatus={req.viewerFollowStatus || "none"}
                  size="small"
                  followLabel="Follow back"
                />
              ) : (
                <>
                  <button
                    style={styles.approveBtn}
                    onClick={() => handleApprove(req.username)}
                  >
                    Confirm
                  </button>
                  <button
                    style={styles.rejectBtn}
                    onClick={() => handleReject(req.username)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
