import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { profileApi } from "../api/profile";
import { uploadApi } from "../api/upload";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Common/Avatar";

export default function SetupProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [width, setWidth] = useState(window.innerWidth);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMobile = width < 480;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be less than 10MB");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const { url } = await uploadApi.uploadFile(file);
      setAvatarUrl(url);
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleContinue = async () => {
    const payload = {};
    if (avatarUrl) payload.avatarUrl = avatarUrl;
    if (bio.trim()) payload.bio = bio.trim();

    if (Object.keys(payload).length === 0) {
      navigate("/", { replace: true });
      return;
    }

    setSaving(true);
    setError("");
    try {
      await profileApi.updateProfile(payload);
      await refreshUser();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    navigate("/", { replace: true });
  };

  const styles = {
    page: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #fdf2f4 0%, #fff 50%, #fdf2f4 100%)",
      padding: isMobile ? 12 : 20,
    },
    card: {
      position: "relative",
      background: "#fff",
      borderRadius: isMobile ? 16 : 20,
      padding: isMobile ? "32px 20px 24px" : "40px 36px",
      maxWidth: 440,
      width: "100%",
      boxShadow: "0 4px 32px rgba(174, 21, 54, 0.10)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: isMobile ? 16 : 20,
    },
    closeBtn: {
      position: "absolute",
      top: isMobile ? 10 : 14,
      right: isMobile ? 10 : 14,
      width: 32,
      height: 32,
      borderRadius: "50%",
      border: "none",
      background: "#f5f5f5",
      color: "#666",
      fontSize: 18,
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "background 0.2s, color 0.2s",
      lineHeight: 1,
      zIndex: 1,
    },
    subtitle: {
      color: "#8a7a7a",
      fontSize: isMobile ? 13 : 14,
      textAlign: "center",
      lineHeight: 1.5,
      marginTop: -8,
      padding: "0 8px",
    },
    avatarSection: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 12,
    },
    avatarOverlay: {
      position: "relative",
      cursor: "pointer",
    },
    avatarBadge: {
      position: "absolute",
      bottom: 2,
      right: 2,
      width: 28,
      height: 28,
      borderRadius: "50%",
      background: "#ae1536",
      color: "#fff",
      border: "3px solid #fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 16,
      fontWeight: 700,
      lineHeight: 1,
    },
    uploadBtn: {
      padding: isMobile ? "7px 16px" : "8px 20px",
      background: "#ae1536",
      color: "#fff",
      border: "none",
      borderRadius: 8,
      fontSize: 13,
      fontWeight: 600,
      cursor: "pointer",
      transition: "background 0.2s",
    },
    label: {
      fontSize: 13,
      fontWeight: 600,
      color: "#262626",
      alignSelf: "flex-start",
      marginBottom: -8,
    },
    textarea: {
      width: "100%",
      padding: "12px",
      border: "1px solid #dbdbdb",
      borderRadius: 10,
      fontSize: 14,
      outline: "none",
      resize: "vertical",
      minHeight: isMobile ? 60 : 70,
      fontFamily: "inherit",
      background: "#fafafa",
      transition: "border-color 0.2s",
      boxSizing: "border-box",
    },
    charCount: {
      fontSize: 11,
      color: "#8e8e8e",
      textAlign: "right",
      marginTop: -12,
      width: "100%",
    },
    continueBtn: {
      width: "100%",
      padding: isMobile ? "11px" : "12px",
      border: "none",
      borderRadius: 10,
      background: "#ae1536",
      color: "#fff",
      fontSize: 15,
      fontWeight: 600,
      cursor: "pointer",
      transition: "background 0.2s, transform 0.1s",
    },
    skipBtn: {
      background: "none",
      border: "none",
      color: "#8e8e8e",
      fontSize: 14,
      cursor: "pointer",
      padding: 4,
      transition: "color 0.2s",
    },
    error: {
      color: "#ed4956",
      fontSize: 13,
      textAlign: "center",
    },
    divider: {
      width: "100%",
      display: "flex",
      alignItems: "center",
      gap: 12,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      background: "#efefef",
    },
    dividerText: {
      fontSize: 12,
      color: "#b0b0b0",
      fontWeight: 500,
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Close / Cancel button */}
        <button
          style={styles.closeBtn}
          onClick={handleSkip}
          title="Skip and continue"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#eee";
            e.currentTarget.style.color = "#333";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#f5f5f5";
            e.currentTarget.style.color = "#666";
          }}
        >
          ✕
        </button>

        <img
          src="/logo.png"
          alt="Logo"
          style={{ height: isMobile ? 36 : 40 }}
        />
        <p style={styles.subtitle}>
          Welcome{user?.name ? `, ${user.name}` : ""}! Add a profile photo and
          bio so people can find you.
        </p>

        {/* Avatar upload section */}
        <div style={styles.avatarSection}>
          <div
            style={styles.avatarOverlay}
            onClick={() => fileInputRef.current?.click()}
            title="Upload profile picture"
          >
            <Avatar
              src={avatarUrl || user?.avatarUrl}
              alt={user?.username || "?"}
              size={isMobile ? 88 : 100}
            />
            <div style={styles.avatarBadge}>+</div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleAvatarUpload}
          />
          <button
            style={{ ...styles.uploadBtn, opacity: uploading ? 0.5 : 1 }}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            onMouseEnter={(e) => {
              if (!uploading) e.target.style.background = "#8c1029";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#ae1536";
            }}
          >
            {uploading
              ? "Uploading..."
              : avatarUrl
                ? "Change Photo"
                : "Upload Photo"}
          </button>
        </div>

        {/* Bio section */}
        <div style={styles.divider}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>optional</span>
          <div style={styles.dividerLine} />
        </div>

        <span style={styles.label}>Bio</span>
        <textarea
          style={styles.textarea}
          placeholder="Write a short bio about yourself..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          onFocus={(e) => {
            e.target.style.borderColor = "#ae1536";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#dbdbdb";
          }}
        />
        <div style={styles.charCount}>{bio.length}/160</div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{ ...styles.continueBtn, opacity: saving ? 0.6 : 1 }}
          onClick={handleContinue}
          disabled={saving}
          onMouseEnter={(e) => {
            if (!saving) e.target.style.background = "#8c1029";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "#ae1536";
          }}
        >
          {saving
            ? "Saving..."
            : avatarUrl || bio.trim()
              ? "Save & Continue"
              : "Continue"}
        </button>

        <button
          style={styles.skipBtn}
          onClick={handleSkip}
          onMouseEnter={(e) => {
            e.target.style.color = "#555";
          }}
          onMouseLeave={(e) => {
            e.target.style.color = "#8e8e8e";
          }}
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
