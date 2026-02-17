import React from "react";

const styles = {
  wrapper: (size) => ({
    width: size,
    height: size,
    borderRadius: "50%",
    overflow: "hidden",
    flexShrink: 0,
    background: "#efefef",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  img: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  fallback: (size) => ({
    fontSize: size * 0.4,
    fontWeight: 600,
    color: "#8e8e8e",
    textTransform: "uppercase",
    userSelect: "none",
  }),
  storyRing: {
    background: "linear-gradient(45deg, #e6436d, #c92b55, #ae1536)",
    padding: 3,
    borderRadius: "50%",
  },
  storyRingSeen: {
    background: "#c8c8c8",
    padding: 3,
    borderRadius: "50%",
  },
  innerRing: {
    background: "#fff",
    padding: 2,
    borderRadius: "50%",
  },
};

export default function Avatar({
  src,
  alt = "",
  size = 40,
  hasStory,
  storySeen,
  isOwnStory,
  onClick,
  style: extraStyle,
}) {
  const initial = (alt || "?")[0];

  const content = (
    <div
      style={{
        ...styles.wrapper(size),
        cursor: onClick ? "pointer" : "default",
        ...extraStyle,
      }}
      onClick={onClick}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          style={styles.img}
          onError={(e) => {
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "flex";
          }}
        />
      ) : null}
      <span
        style={{ ...styles.fallback(size), display: src ? "none" : "flex" }}
      >
        {initial}
      </span>
    </div>
  );

  if (hasStory) {
    const ringStyle =
      storySeen || isOwnStory ? styles.storyRingSeen : styles.storyRing;
    return (
      <div style={ringStyle} onClick={onClick}>
        <div style={styles.innerRing}>{content}</div>
      </div>
    );
  }

  return content;
}
