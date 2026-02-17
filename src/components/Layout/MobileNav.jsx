import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { notificationsApi } from "../../api/notifications";
import Icon from "../Common/Icon";
import Avatar from "../Common/Avatar";
import CreatePost from "../Post/CreatePost";
import CreateStory from "../Story/CreateStory";

const styles = {
  nav: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    background: "#fff",
    borderTop: "1px solid #dbdbdb",
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    padding: "8px 0",
    paddingBottom: "max(8px, env(safe-area-inset-bottom))",
    zIndex: 100,
  },
  item: (active) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    color: active ? "#8b3d55" : "#8e8e8e",
    background: "none",
    border: "none",
    cursor: "pointer",
  }),
  createMenu: {
    position: "fixed",
    bottom: 70,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 8px 32px rgba(0,0,0,0.16)",
    overflow: "hidden",
    zIndex: 200,
    minWidth: 180,
    border: "1px solid #efefef",
  },
  createMenuItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 16px",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    border: "none",
    background: "none",
    width: "100%",
    color: "#262626",
    textAlign: "left",
  },
};

export default function MobileNav() {
  const { user } = useAuth();
  const location = useLocation();
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [unseenCount, setUnseenCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await notificationsApi.getUnseenCount();
        setUnseenCount(res?.count || 0);
      } catch {}
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location.pathname === "/notifications") {
      setUnseenCount(0);
      notificationsApi.markAllSeen().catch(() => {});
    }
  }, [location.pathname]);

  const items = [
    { to: "/", icon: "home", iconActive: "homeFilled" },
    { to: "/search", icon: "search" },
    { action: "create", icon: "plus" },
    { to: "/notifications", icon: "bell", badge: unseenCount > 0 },
    { to: `/profile/${user?.username}`, icon: "user", isProfile: true },
  ];

  return (
    <>
      <nav style={styles.nav}>
        {items.map((item, i) => {
          if (item.action === "create") {
            return (
              <button
                key={i}
                style={styles.item(showCreateMenu)}
                onClick={() => setShowCreateMenu(!showCreateMenu)}
              >
                <Icon name={item.icon} size={26} />
              </button>
            );
          }
          return (
            <NavLink key={i} to={item.to} end={item.to === "/"}>
              {({ isActive }) => (
                <div style={styles.item(isActive)}>
                  {item.isProfile ? (
                    <Avatar
                      src={user?.avatarUrl}
                      alt={user?.username}
                      size={28}
                      style={isActive ? { border: "2px solid #8b3d55" } : {}}
                    />
                  ) : (
                    <span style={{ position: "relative", display: "flex" }}>
                      <Icon
                        name={
                          isActive && item.iconActive
                            ? item.iconActive
                            : item.icon
                        }
                        size={26}
                      />
                      {item.badge && (
                        <span
                          style={{
                            position: "absolute",
                            top: -2,
                            right: -4,
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#ed4956",
                            border: "2px solid #fff",
                          }}
                        />
                      )}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {showCreateMenu && (
        <>
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 199,
            }}
            onClick={() => setShowCreateMenu(false)}
          />
          <div style={styles.createMenu}>
            <button
              style={styles.createMenuItem}
              onClick={() => {
                setShowCreateMenu(false);
                setShowCreatePost(true);
              }}
            >
              <Icon name="image" size={20} /> New Post
            </button>
            <button
              style={styles.createMenuItem}
              onClick={() => {
                setShowCreateMenu(false);
                setShowCreateStory(true);
              }}
            >
              <Icon name="camera" size={20} /> New Story
            </button>
          </div>
        </>
      )}

      {showCreatePost && (
        <CreatePost onClose={() => setShowCreatePost(false)} />
      )}
      {showCreateStory && (
        <CreateStory onClose={() => setShowCreateStory(false)} />
      )}
    </>
  );
}
