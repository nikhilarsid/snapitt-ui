import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../Common/Icon";

const styles = {
  header: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    background: "#fff",
    borderBottom: "1px solid #efefef",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 16px",
    zIndex: 100,
  },
  logo: {
    fontSize: 22,
    fontWeight: 800,
    color: "#8b3d55",
    letterSpacing: -0.5,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    cursor: "pointer",
    userSelect: "none",
  },
  iconBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
    borderRadius: "50%",
    border: "none",
    background: "none",
    cursor: "pointer",
    color: "#262626",
    transition: "background 0.15s",
  },
};

export default function MobileHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={styles.header}>
      <div style={styles.logo} onClick={() => navigate("/")}>
        Snappit
      </div>
      <button style={styles.iconBtn} onClick={logout}>
        <Icon name="logout" size={22} />
      </button>
    </header>
  );
}
