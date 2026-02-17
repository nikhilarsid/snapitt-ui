import React from "react";

const styles = {
  fullScreen: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    width: "100%",
  },
  inline: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    width: "100%",
  },
  spinner: {
    width: 36,
    height: 36,
    border: "3px solid #efefef",
    borderTopColor: "#8b3d55",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};

export default function Loader({ fullScreen, size = 36 }) {
  return (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={fullScreen ? styles.fullScreen : styles.inline}>
        <div style={{ ...styles.spinner, width: size, height: size }} />
      </div>
    </>
  );
}
