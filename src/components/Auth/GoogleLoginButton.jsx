import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";

const styles = {
  button: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    padding: "10px",
    border: "none",
    borderRadius: 8,
    background: "#4285f4",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  googleIcon: {
    width: 18,
    height: 18,
  },
  error: {
    color: "#ed4956",
    fontSize: 12,
    textAlign: "center",
  },
};

export default function GoogleLoginButton() {
  const { googleLogin } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const btnRef = useRef(null);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google) return;

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleResponse,
      });

      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: "100%",
        text: "continue_with",
        shape: "pill",
      });
    } catch (err) {
      console.warn("Google Identity Services not available");
    }
  }, []);

  const handleGoogleResponse = async (response) => {
    if (!response?.credential) return;
    setError("");
    setLoading(true);
    try {
      await googleLogin(response.credential);
    } catch (err) {
      setError(err.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <div ref={btnRef} style={{ display: "flex", justifyContent: "center" }} />
      {loading && (
        <p
          style={{
            fontSize: 12,
            color: "#8e8e8e",
            textAlign: "center",
            marginTop: 4,
          }}
        >
          Connecting...
        </p>
      )}
      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}
