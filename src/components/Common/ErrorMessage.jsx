import React from "react";

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        gap: 12,
        color: "#8e8e8e",
        textAlign: "center",
      }}
    >
      <span style={{ fontSize: 14 }}>{message || "Something went wrong"}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: "#8b3d55",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 20px",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try Again
        </button>
      )}
    </div>
  );
}
