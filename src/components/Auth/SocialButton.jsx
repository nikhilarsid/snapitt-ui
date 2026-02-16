import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";

const styles = {
  container: {
    width: "100%",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    width: "100%",
    margin: "6px 0",
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: "#e0d5d0",
  },
  dividerText: {
    fontSize: 12,
    fontWeight: 600,
    color: "#a09090",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  error: {
    color: "#e74c3c",
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
  },
  connecting: {
    fontSize: 12,
    color: "#a09090",
    textAlign: "center",
    marginTop: 4,
  },
};

export default function SocialButton({ onSuccess, onError }) {
  const { googleLogin } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const btnRef = useRef(null);
  const initialized = useRef(false);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google || initialized.current) return;

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleResponse,
        auto_select: false,
        ux_mode: "popup",
        use_fedcm_for_prompt: false,
      });

      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: btnRef.current?.offsetWidth || 300,
        text: "continue_with",
        shape: "pill",
        logo_alignment: "center",
        type: "standard",
      });

      initialized.current = true;
    } catch (err) {
      console.warn("Google Identity Services not available:", err);
      setError("Google Sign-In is not available");
    }
  }, []);

  const handleGoogleResponse = async (response) => {
    if (!response?.credential) {
      const msg = "No credential received from Google";
      setError(msg);
      onError?.(msg);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await googleLogin(response.credential);
      onSuccess?.();
    } catch (err) {
      const msg = err.message || "Google login failed";
      setError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.divider}>
        <div style={styles.dividerLine} />
        <span style={styles.dividerText}>or</span>
        <div style={styles.dividerLine} />
      </div>
      <div
        ref={btnRef}
        style={{ display: "flex", justifyContent: "center", marginTop: 8 }}
      />
      {loading && <p style={styles.connecting}>Connecting...</p>}
      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}
