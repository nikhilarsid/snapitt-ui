import React, { useState, useRef } from "react";
import { storiesApi } from "../../api/stories";
import { uploadApi } from "../../api/upload";
import Modal from "../Common/Modal";
import Icon from "../Common/Icon";
import CameraCapture from "../Common/CameraCapture";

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
    background: "#ae1536",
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
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      setError("Please select an image or video file");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("File must be less than 50MB");
      return;
    }
    setError("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if ((!selectedFile && !mediaUrl.trim()) || loading) return;
    setError("");
    setLoading(true);
    try {
      let finalUrl = mediaUrl.trim();

      // If a local file was selected, upload it first
      if (selectedFile) {
        const { url } = await uploadApi.uploadFile(selectedFile);
        finalUrl = url;
      }

      // 24 hours default - no user selection
      const expiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000,
      ).toISOString();
      const newStory = await storiesApi.createStory({
        mediaUrl: finalUrl,
        expiresAt,
      });
      window.dispatchEvent(
        new CustomEvent("snappit:story-created", { detail: newStory }),
      );
      onClose();
    } catch (err) {
      setError(err.message || "Failed to create story");
    } finally {
      setLoading(false);
    }
  };

  const hasMedia = selectedFile || mediaUrl.trim().length > 0;
  const displayPreview =
    previewUrl || (mediaUrl.startsWith("http") ? mediaUrl : "");

  return (
    <Modal isOpen onClose={onClose} title="Create new story" maxWidth={420}>
      <div style={styles.form}>
        {!showUrlInput && !selectedFile && !mediaUrl ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              style={{ display: "none" }}
              onChange={handleFileSelect}
            />
            <div
              style={styles.uploadArea}
              onClick={() => fileInputRef.current?.click()}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#ae1536";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#d4a0b0";
              }}
            >
              <Icon name="image" size={48} />
              <span style={{ fontWeight: 500 }}>Choose photo or video</span>
              <span style={{ fontSize: 12, color: "#aaa" }}>
                or drag & drop a file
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
                color: "#ae1536",
                border: "1px solid #ae1536",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                width: "100%",
              }}
              onClick={() => setShowCamera(true)}
            >
              <Icon name="camera" size={18} /> Take a photo
            </button>
            <button
              style={{
                ...styles.button,
                background: "transparent",
                color: "#ae1536",
                border: "1px solid #ae1536",
              }}
              onClick={() => setShowUrlInput(true)}
            >
              Paste image URL
            </button>
          </>
        ) : !previewUrl && !selectedFile ? (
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
                color: "#ae1536",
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
            {displayPreview &&
              (selectedFile?.type?.startsWith("video/") ? (
                <video
                  src={displayPreview}
                  style={styles.preview}
                  controls
                  muted
                />
              ) : (
                <img
                  src={displayPreview}
                  alt="Preview"
                  style={styles.preview}
                />
              ))}
            <button
              style={{
                background: "none",
                border: "none",
                color: "#ae1536",
                fontSize: 13,
                cursor: "pointer",
                padding: 4,
              }}
              onClick={() => {
                setMediaUrl("");
                setPreviewUrl("");
                setSelectedFile(null);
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
            ...(!hasMedia || loading ? styles.buttonDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={!hasMedia || loading}
        >
          {loading ? "Uploading..." : "Share Story"}
        </button>
      </div>

      {showCamera && (
        <CameraCapture
          onCapture={(file, preview) => {
            setSelectedFile(file);
            setPreviewUrl(preview);
            setError("");
            setShowCamera(false);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}
    </Modal>
  );
}
