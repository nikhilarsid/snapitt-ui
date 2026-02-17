import React, { useState, useRef } from "react";
import { profileApi } from "../../api/profile";
import { uploadApi } from "../../api/upload";
import { useAuth } from "../../context/AuthContext";
import Modal from "../Common/Modal";
import Avatar from "../Common/Avatar";

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  avatarSection: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  avatarInput: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  uploadBtn: {
    padding: "8px 16px",
    background: "#8b3d55",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    alignSelf: "flex-start",
  },
  uploadBtnDisabled: {
    opacity: 0.5,
    cursor: "default",
  },
  urlToggle: {
    background: "none",
    border: "none",
    color: "#8e8e8e",
    fontSize: 12,
    cursor: "pointer",
    padding: 0,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#262626",
    marginBottom: 4,
    display: "block",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #dbdbdb",
    borderRadius: 8,
    fontSize: 14,
    outline: "none",
    background: "#fafafa",
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #dbdbdb",
    borderRadius: 8,
    fontSize: 14,
    outline: "none",
    resize: "vertical",
    minHeight: 60,
    fontFamily: "inherit",
    background: "#fafafa",
  },
  charCount: {
    fontSize: 11,
    color: "#8e8e8e",
    textAlign: "right",
    marginTop: -8,
  },
  button: {
    padding: "10px 20px",
    background: "#8b3d55",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "default",
  },
  error: {
    color: "#ed4956",
    fontSize: 13,
  },
  success: {
    color: "#58c322",
    fontSize: 13,
  },
};

export default function EditProfile({ profile, onClose, onUpdate }) {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: profile.name || "",
    bio: profile.bio || "",
    avatarUrl: profile.avatarUrl || "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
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
      setForm((prev) => ({ ...prev, avatarUrl: url }));
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    const payload = {};
    if (form.name.trim() && form.name !== profile.name)
      payload.name = form.name.trim();
    if (form.bio !== profile.bio) payload.bio = form.bio.trim();
    if (form.avatarUrl !== profile.avatarUrl)
      payload.avatarUrl = form.avatarUrl.trim();

    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }

    if (payload.name && payload.name.length > 100) {
      setError("Name must be under 100 characters");
      return;
    }
    if (payload.bio !== undefined && payload.bio.length > 160) {
      setError("Bio must be under 160 characters");
      return;
    }
    if (
      payload.avatarUrl &&
      payload.avatarUrl.length > 0 &&
      !payload.avatarUrl.startsWith("/uploads/")
    ) {
      try {
        const url = new URL(payload.avatarUrl);
        if (!["http:", "https:"].includes(url.protocol)) {
          setError("Avatar URL must start with http:// or https://");
          return;
        }
      } catch {
        setError("Please enter a valid URL for avatar");
        return;
      }
    }

    setError("");
    setLoading(true);
    try {
      const updated = await profileApi.updateProfile(payload);
      await refreshUser();
      onUpdate(updated);
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Edit profile" maxWidth={450}>
      <div style={styles.form}>
        <div style={styles.avatarSection}>
          <Avatar src={form.avatarUrl} alt={profile.username} size={56} />
          <div style={styles.avatarInput}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAvatarUpload}
            />
            <button
              type="button"
              style={{
                ...styles.uploadBtn,
                ...(uploading ? styles.uploadBtnDisabled : {}),
              }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Change photo"}
            </button>
            {!showUrlInput ? (
              <button
                type="button"
                style={styles.urlToggle}
                onClick={() => setShowUrlInput(true)}
              >
                Or paste image URL
              </button>
            ) : (
              <input
                style={styles.input}
                placeholder="https://example.com/avatar.jpg"
                value={form.avatarUrl}
                onChange={(e) =>
                  setForm({ ...form, avatarUrl: e.target.value })
                }
              />
            )}
          </div>
        </div>

        <div>
          <label style={styles.label}>Name</label>
          <input
            style={styles.input}
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            maxLength={100}
          />
          <div style={styles.charCount}>{form.name.length}/100</div>
        </div>

        <div>
          <label style={styles.label}>Bio</label>
          <textarea
            style={styles.textarea}
            placeholder="Write something about yourself..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            maxLength={160}
          />
          <div style={styles.charCount}>{form.bio.length}/160</div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{
            ...styles.button,
            ...(loading ? styles.buttonDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </Modal>
  );
}
