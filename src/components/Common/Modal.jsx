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
    zIndex: 1000,
    padding: 20,
    animation: "fadeIn 0.2s ease",
  },
  content: {
    background: "#fff",
    borderRadius: 16,
    maxWidth: 500,
    width: "100%",
    maxHeight: "90vh",
    overflow: "auto",
    position: "relative",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderBottom: "1px solid #efefef",
    fontWeight: 600,
    fontSize: 16,
  },
  closeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 24,
    color: "#262626",
    padding: 4,
    display: "flex",
    lineHeight: 1,
  },
  body: {
    padding: 16,
  },
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth,
  noPadding,
}) {
  if (!isOpen) return null;

  return (
    <div
      style={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        style={{ ...styles.content, maxWidth: maxWidth || 500 }}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div style={styles.header}>
            <span>{title}</span>
            <button style={styles.closeBtn} onClick={onClose}>
              ×
            </button>
          </div>
        )}
        <div style={noPadding ? {} : styles.body}>{children}</div>
      </div>
    </div>
  );
}
