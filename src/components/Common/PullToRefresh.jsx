import React, { useRef, useState, useCallback } from "react";

const THRESHOLD = 70;
const MAX_PULL = 120;

const styles = {
  wrapper: {
    position: "relative",
    overflowX: "hidden",
  },
  indicator: (pullDistance, refreshing) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: refreshing ? 48 : Math.min(pullDistance, MAX_PULL) * 0.5,
    overflow: "hidden",
    transition: refreshing || pullDistance === 0 ? "height 0.25s ease" : "none",
  }),
  spinner: (pullDistance, refreshing) => ({
    width: 24,
    height: 24,
    border: "2.5px solid #e0e0e0",
    borderTopColor: "#ae1536",
    borderRadius: "50%",
    opacity: refreshing ? 1 : Math.min(pullDistance / THRESHOLD, 1),
    transform: `rotate(${refreshing ? 0 : pullDistance * 2}deg)`,
    animation: refreshing ? "ptr-spin 0.6s linear infinite" : "none",
    transition: refreshing ? "none" : "opacity 0.1s",
  }),
};

export default function PullToRefresh({ onRefresh, children }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const handleTouchStart = useCallback(
    (e) => {
      if (refreshing) return;
      if (window.scrollY <= 0) {
        startY.current = e.touches[0].clientY;
        pulling.current = true;
      }
    },
    [refreshing],
  );

  const handleTouchMove = useCallback(
    (e) => {
      if (!pulling.current || refreshing) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta > 0 && window.scrollY <= 0) {
        setPullDistance(delta);
      } else {
        setPullDistance(0);
      }
    },
    [refreshing],
  );

  const handleTouchEnd = useCallback(async () => {
    if (!pulling.current || refreshing) return;
    pulling.current = false;

    if (pullDistance >= THRESHOLD && onRefresh) {
      setRefreshing(true);
      setPullDistance(0);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, onRefresh, refreshing]);

  return (
    <>
      <style>{`@keyframes ptr-spin { to { transform: rotate(360deg); } }`}</style>
      <div
        style={styles.wrapper}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div style={styles.indicator(pullDistance, refreshing)}>
          <div style={styles.spinner(pullDistance, refreshing)} />
        </div>
        {children}
      </div>
    </>
  );
}
