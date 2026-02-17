import React, { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { followApi } from "../../api/follow";
import useInfiniteScroll from "../../hooks/useInfiniteScroll";
import Modal from "../Common/Modal";
import Avatar from "../Common/Avatar";
import FollowButton from "./FollowButton";
import Loader from "../Common/Loader";
import { useAuth } from "../../context/AuthContext";

const styles = {
  item: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 0",
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  username: {
    fontWeight: 600,
    fontSize: 14,
    color: "#262626",
    textDecoration: "none",
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  mutual: {
    fontSize: 12,
    color: "#8e8e8e",
  },
  list: {
    maxHeight: 400,
    overflowY: "auto",
    padding: "0 4px",
  },
  empty: {
    textAlign: "center",
    color: "#8e8e8e",
    padding: 24,
    fontSize: 14,
  },
};

export default function FollowersList({
  isOpen,
  onClose,
  username,
  type = "followers",
}) {
  const { user } = useAuth();
  const title = type === "followers" ? "Followers" : "Following";

  const fetchFn = useCallback(
    async (cursor) => {
      if (type === "followers") {
        return await followApi.getFollowers(username, 20, cursor);
      } else {
        return await followApi.getFollowing(username, 20, cursor);
      }
    },
    [username, type],
  );

  const { items, loading, hasMore, lastElementRef, initialLoad, refresh } =
    useInfiniteScroll(fetchFn, [], { enabled: false });

  useEffect(() => {
    if (isOpen) refresh();
  }, [isOpen, username, type]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={400}>
      <div style={styles.list}>
        {initialLoad && loading ? (
          <Loader size={24} />
        ) : items.length === 0 ? (
          <p style={styles.empty}>No {type} yet</p>
        ) : (
          items.map((item, i) => (
            <div
              key={item.username || i}
              ref={i === items.length - 1 ? lastElementRef : null}
              style={styles.item}
            >
              <Link to={`/profile/${item.username}`} onClick={onClose}>
                <Avatar src={item.avatarUrl} alt={item.username} size={40} />
              </Link>
              <div style={styles.info}>
                <Link
                  to={`/profile/${item.username}`}
                  style={styles.username}
                  onClick={onClose}
                >
                  {item.username}
                </Link>
                {item.alsoFollowing && (
                  <span style={styles.mutual}>Follows you</span>
                )}
              </div>
              {item.username !== user?.username && (
                <FollowButton
                  username={item.username}
                  isFollowing={
                    item.viewerFollowStatus === "approved" ||
                    (type === "following" && !item.viewerFollowStatus)
                  }
                  initialStatus={
                    item.viewerFollowStatus ||
                    (type === "following" ? "approved" : undefined)
                  }
                />
              )}
            </div>
          ))
        )}
        {loading && !initialLoad && <Loader size={20} />}
      </div>
    </Modal>
  );
}
