import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { profileApi } from "../api/profile";
import { uploadApi } from "../api/upload";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Common/Avatar";

const styles = {
  page: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #fdf6f0 0%, #f5ede8 100%)",
    padding: 20,
  },
  card: {
    background: "#fff",
    borderRadius: 20,
    padding: "40px 36px",
    maxWidth: 420,
    width: "100%",
    boxShadow: "0 4px 24px rgba(139, 61, 85, 0.08)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 20,
  },
  logo: {
    fontSize: 32,
    fontWeight: 800,
    color: "#8b3d55",
    letterSpacing: -1,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  subtitle: {
    color: "#8a7a7a",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 1.5,
    marginTop: -12,
  },
  avatarSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  uploadBtn: {
    padding: "8px 20px",
    background: "#8b3d55",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #dbdbdb",
    borderRadius: 10,
    fontSize: 14,
    outline: "none",
    resize: "vertical",
    minHeight: 70,
    fontFamily: "inherit",
    background: "#fafafa",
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
    padding: "12px",
    border: "none",
    borderRadius: 10,
    background: "#8b3d55",
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  skipBtn: {
    background: "none",
    border: "none",
    color: "#8e8e8e",
    fontSize: 14,
    cursor: "pointer",
    padding: 4,
  },
  error: {
    color: "#ed4956",
    fontSize: 13,
  },
};

export default function SetupProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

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

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.logo}>Snappit</h1>
        <p style={styles.subtitle}>
          Welcome, {user?.name || user?.username}! Set up your profile so people
          can find you.
        </p>

        <div style={styles.avatarSection}>
          <Avatar
            src={avatarUrl || user?.avatarUrl}
            alt={user?.username}
            size={96}
          />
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
          >
            {uploading ? "Uploading..." : "Upload Profile Picture"}
          </button>
        </div>

        <textarea
          style={styles.textarea}
          placeholder="Write a short bio about yourself..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
        />
        <div style={styles.charCount}>{bio.length}/160</div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{ ...styles.continueBtn, opacity: saving ? 0.6 : 1 }}
          onClick={handleContinue}
          disabled={saving}
        >
          {saving ? "Saving..." : "Continue"}
        </button>

        <button style={styles.skipBtn} onClick={handleSkip}>
          Skip for now
        </button>
      </div>
    </div>
  );
}
