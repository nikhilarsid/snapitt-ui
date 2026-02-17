import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { notificationsApi } from "../../api/notifications";
import Icon from "../Common/Icon";
import Avatar from "../Common/Avatar";
import CreatePost from "../Post/CreatePost";
import CreateStory from "../Story/CreateStory";
import ConfirmLogoutModal from "../Common/ConfirmLogoutModal";

const styles = {
  navbar: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    height: 64,
    background: "#fff",
    borderBottom: "1px solid #efefef",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    zIndex: 100,
    boxShadow: "0 1px 8px rgba(0,0,0,0.04)",
  },
  logoSection: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 800,
    color: "#8b3d55",
    letterSpacing: -0.5,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    cursor: "pointer",
    textDecoration: "none",
  },
  navCenter: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  navItem: (active) => ({
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 16px",
    borderRadius: 10,
    cursor: "pointer",
    background: active ? "rgba(139, 61, 85, 0.08)" : "transparent",
    border: "none",
    fontSize: 14,
    fontWeight: active ? 600 : 400,
    color: active ? "#8b3d55" : "#555",
    transition: "all 0.15s ease",
    textDecoration: "none",
    whiteSpace: "nowrap",
  }),
  navItemHover: {
    background: "#f5f0f0",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  createBtn: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 16px",
    borderRadius: 10,
    border: "none",
    background: "#8b3d55",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
    position: "relative",
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    borderRadius: 10,
    border: "none",
    background: "transparent",
    color: "#888",
    cursor: "pointer",
    transition: "all 0.15s",
  },
  createMenu: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 0,
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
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
    transition: "background 0.15s",
  },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState(null);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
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

  // Mark notifications as seen and clear badge when on notifications page
  useEffect(() => {
    if (location.pathname === "/notifications") {
      setUnseenCount(0);
      notificationsApi.markAllSeen().catch(() => {});
    }
  }, [location.pathname]);

  const navItems = [
    { to: "/", icon: "home", iconActive: "homeFilled", label: "Feed" },
    { to: "/search", icon: "search", label: "Search" },
    {
      to: "/notifications",
      icon: "bell",
      label: "Notifications",
      badge: unseenCount > 0,
    },
    {
      to: `/profile/${user?.username}`,
      icon: "user",
      label: "Profile",
      isProfile: true,
    },
  ];

  return (
    <>
      <nav style={styles.navbar}>
        <div style={styles.logoSection}>
          <NavLink to="/" style={styles.logoText}>
            Snappit
          </NavLink>
        </div>

        <div style={styles.navCenter}>
          {navItems.map((item, i) => (
            <NavLink
              key={i}
              to={item.to}
              end={item.to === "/"}
              style={({ isActive }) => ({
                ...styles.navItem(isActive),
                ...(hoveredItem === i && !false
                  ? { background: "#f5f0f0" }
                  : {}),
              })}
              onMouseEnter={() => setHoveredItem(i)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              {({ isActive }) => (
                <>
                  {item.isProfile ? (
                    <Avatar
                      src={user?.avatarUrl}
                      alt={user?.username}
                      size={24}
                      style={
                        isActive
                          ? { border: "2px solid #8b3d55", borderRadius: "50%" }
                          : {}
                      }
                    />
                  ) : (
                    <span style={{ position: "relative", display: "flex" }}>
                      <Icon
                        name={
                          isActive && item.iconActive
                            ? item.iconActive
                            : item.icon
                        }
                        size={20}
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
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div style={styles.navRight}>
          <div style={{ position: "relative" }}>
            <button
              style={styles.createBtn}
              onClick={() => setShowCreateMenu(!showCreateMenu)}
              onMouseEnter={(e) => {
                e.target.style.background = "#7a3349";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#8b3d55";
              }}
            >
              <Icon name="plus" size={18} style={{ color: "#fff" }} />
              Create
            </button>
            {showCreateMenu && (
              <div style={styles.createMenu}>
                <button
                  style={styles.createMenuItem}
                  onClick={() => {
                    setShowCreateMenu(false);
                    setShowCreatePost(true);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f5f5f5";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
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
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f5f5f5";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "none";
                  }}
                >
                  <Icon name="camera" size={20} /> New Story
                </button>
              </div>
            )}
          </div>

          <button
            style={{
              ...styles.logoutBtn,
              ...(hoveredItem === "logout"
                ? { background: "#fee", color: "#e74c3c" }
                : {}),
            }}
            onMouseEnter={() => setHoveredItem("logout")}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => setShowLogoutConfirm(true)}
            title="Logout"
          >
            <Icon name="logout" size={20} />
          </button>
        </div>
      </nav>

      {showCreateMenu && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99,
          }}
          onClick={() => setShowCreateMenu(false)}
        />
      )}

      {showCreatePost && (
        <CreatePost onClose={() => setShowCreatePost(false)} />
      )}
      {showCreateStory && (
        <CreateStory onClose={() => setShowCreateStory(false)} />
      )}

      <ConfirmLogoutModal
        isOpen={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={async () => {
          setShowLogoutConfirm(false);
          await logout();
          navigate("/login");
        }}
      />
    </>
  );
}
