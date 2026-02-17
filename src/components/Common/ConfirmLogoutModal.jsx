import React from "react";

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.65)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1100,
    padding: 20,
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "28px 24px 20px",
    maxWidth: 340,
    width: "100%",
    textAlign: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: "#262626",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#8e8e8e",
    marginBottom: 24,
    lineHeight: 1.5,
  },
  btnRow: {
    display: "flex",
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    padding: "10px 0",
    borderRadius: 8,
    border: "1px solid #dbdbdb",
    background: "#fff",
    color: "#262626",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  confirmBtn: {
    flex: 1,
    padding: "10px 0",
    borderRadius: 8,
    border: "none",
    background: "#ed4956",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default function ConfirmLogoutModal({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div
      style={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel?.();
      }}
    >
      <div style={styles.card}>
        <div style={styles.title}>Log Out</div>
        <div style={styles.subtitle}>Are you sure you want to log out?</div>
        <div style={styles.btnRow}>
          <button style={styles.cancelBtn} onClick={onCancel}>
            Cancel
          </button>
          <button style={styles.confirmBtn} onClick={onConfirm}>
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
