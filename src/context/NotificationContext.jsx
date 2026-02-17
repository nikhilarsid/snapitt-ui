import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { notificationsApi } from "../api/notifications";
import { useLocation } from "react-router-dom";

const NotificationContext = createContext(null);

const WS_RECONNECT_DELAY = 3000;

/** Play a short two-tone chime using the Web Audio API */
function playNotificationSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // First tone – 880 Hz (A5)
    const o1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    o1.type = "sine";
    o1.frequency.value = 880;
    g1.gain.setValueAtTime(0.18, ctx.currentTime);
    g1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    o1.connect(g1).connect(ctx.destination);
    o1.start(ctx.currentTime);
    o1.stop(ctx.currentTime + 0.15);

    // Second tone – 1174 Hz (D6), slightly delayed
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = "sine";
    o2.frequency.value = 1174;
    g2.gain.setValueAtTime(0.18, ctx.currentTime + 0.1);
    g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o2.connect(g2).connect(ctx.destination);
    o2.start(ctx.currentTime + 0.1);
    o2.stop(ctx.currentTime + 0.3);

    // Clean up after the sound finishes
    setTimeout(() => ctx.close(), 500);
  } catch {
    // AudioContext may be blocked until user interaction — silently ignore
  }
}

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [unseenCount, setUnseenCount] = useState(0);
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);

  // Reset count when user logs out
  useEffect(() => {
    if (!user) {
      setUnseenCount(0);
    }
  }, [user]);

  // Mark as seen when user visits /notifications
  useEffect(() => {
    if (location.pathname === "/notifications" && unseenCount > 0) {
      setUnseenCount(0);
      notificationsApi.markAllSeen().catch(() => {});
    }
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // WebSocket connection
  const connect = useCallback(() => {
    if (!user) return;

    // Build WS url relative to the current host (works with Vite proxy & production)
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/notifications`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("[WS] connected");
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.action === "NEW") {
          playNotificationSound();
          // If the user is currently on the notifications page, mark it seen immediately
          if (window.location.pathname === "/notifications") {
            notificationsApi.markAllSeen().catch(() => {});
          } else {
            setUnseenCount((prev) => prev + 1);
          }
        } else if (payload.action === "REMOVED") {
          setUnseenCount((prev) => Math.max(0, prev - 1));
        }
      } catch {
        // ignore malformed messages
      }
    };

    ws.onclose = () => {
      console.log("[WS] disconnected, reconnecting...");
      reconnectTimerRef.current = setTimeout(connect, WS_RECONNECT_DELAY);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [user]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null; // prevent reconnect on intentional close
        wsRef.current.close();
      }
    };
  }, [connect]);

  return (
    <NotificationContext.Provider value={{ unseenCount, setUnseenCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  return ctx;
}
