import React, { useState, useRef } from "react";
import { storiesApi } from "../../api/stories";
import Modal from "../Common/Modal";
import Icon from "../Common/Icon";

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #dbdbdb",
    borderRadius: 8,
    fontSize: 14,
    outline: "none",
    background: "#fafafa",
  },
  preview: {
    width: "100%",
    maxHeight: 300,
    objectFit: "cover",
    borderRadius: 8,
    background: "#000",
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
  uploadArea: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 40,
    border: "2px dashed #d4a0b0",
    borderRadius: 12,
    cursor: "pointer",
    color: "#8e8e8e",
    fontSize: 14,
    background: "#fdf6f0",
    transition: "border-color 0.2s, background 0.2s",
  },
  orDivider: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    margin: "4px 0",
    color: "#8e8e8e",
    fontSize: 13,
  },
  orLine: {
    flex: 1,
    height: 1,
    background: "#dbdbdb",
  },
  durationNote: {
    fontSize: 12,
    color: "#8e8e8e",
    textAlign: "center",
  },
};

export default function CreateStory({ onClose }) {
  const [mediaUrl, setMediaUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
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
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    // For now, convert to base64 data URL since backend expects a URL
    const reader = new FileReader();
    reader.onload = () => setMediaUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!mediaUrl.trim() || loading) return;
    setError("");
    setLoading(true);
    try {
      // 24 hours default - no user selection
      const expiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000,
      ).toISOString();
      await storiesApi.createStory({ mediaUrl: mediaUrl.trim(), expiresAt });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to create story");
    } finally {
      setLoading(false);
    }
  };

  const displayPreview =
    previewUrl || (mediaUrl.startsWith("http") ? mediaUrl : "");

  return (
    <Modal isOpen onClose={onClose} title="Create new story" maxWidth={420}>
      <div style={styles.form}>
        {!showUrlInput && !mediaUrl ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFileSelect}
            />
            <div
              style={styles.uploadArea}
              onClick={() => fileInputRef.current?.click()}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#8b3d55";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#d4a0b0";
              }}
            >
              <Icon name="camera" size={48} />
              <span style={{ fontWeight: 500 }}>Choose from gallery</span>
              <span style={{ fontSize: 12, color: "#aaa" }}>
                or drag & drop an image
              </span>
            </div>
            <div style={styles.orDivider}>
              <span style={styles.orLine} />
              <span>OR</span>
              <span style={styles.orLine} />
            </div>
            <button
              style={{
                ...styles.button,
                background: "transparent",
                color: "#8b3d55",
                border: "1px solid #8b3d55",
              }}
              onClick={() => setShowUrlInput(true)}
            >
              Paste image URL
            </button>
          </>
        ) : !previewUrl && !mediaUrl.startsWith("data:") ? (
          <>
            <input
              style={styles.input}
              placeholder="Paste image URL (https://...)"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              autoFocus
            />
            {mediaUrl && (
              <img
                src={mediaUrl}
                alt="Preview"
                style={styles.preview}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            )}
            <button
              style={{
                background: "none",
                border: "none",
                color: "#8b3d55",
                fontSize: 13,
                cursor: "pointer",
                padding: 4,
              }}
              onClick={() => {
                setMediaUrl("");
                setShowUrlInput(false);
              }}
            >
              ← Back to upload
            </button>
          </>
        ) : (
          <>
            {displayPreview && (
              <img src={displayPreview} alt="Preview" style={styles.preview} />
            )}
            <button
              style={{
                background: "none",
                border: "none",
                color: "#8b3d55",
                fontSize: 13,
                cursor: "pointer",
                padding: 4,
              }}
              onClick={() => {
                setMediaUrl("");
                setPreviewUrl("");
                setShowUrlInput(false);
              }}
            >
              ← Choose different image
            </button>
          </>
        )}

        <p style={styles.durationNote}>Story will be visible for 24 hours</p>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{
            ...styles.button,
            ...(!mediaUrl.trim() || loading ? styles.buttonDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={!mediaUrl.trim() || loading}
        >
          {loading ? "Sharing..." : "Share Story"}
        </button>
      </div>
    </Modal>
  );
}
