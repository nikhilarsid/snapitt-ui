import React, { useState, useRef, useEffect, useCallback } from "react";
import Icon from "./Icon";

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "#000",
    zIndex: 2000,
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    background: "rgba(0,0,0,0.6)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  headerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: 600,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: 28,
    cursor: "pointer",
    lineHeight: 1,
    padding: "4px 8px",
  },
  switchBtn: {
    background: "rgba(255,255,255,0.2)",
    border: "none",
    color: "#fff",
    borderRadius: "50%",
    width: 40,
    height: 40,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
  },
  videoContainer: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  controls: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px 40px",
    background: "rgba(0,0,0,0.6)",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    gap: 40,
  },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: "50%",
    border: "4px solid #fff",
    background: "transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "transform 0.1s",
  },
  captureBtnInner: {
    width: 58,
    height: 58,
    borderRadius: "50%",
    background: "#fff",
    transition: "transform 0.1s",
  },
  permissionScreen: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    color: "#fff",
    padding: 32,
    textAlign: "center",
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 600,
  },
  permissionText: {
    fontSize: 14,
    color: "#aaa",
    lineHeight: 1.6,
    maxWidth: 300,
  },
  retryBtn: {
    padding: "10px 28px",
    background: "#ae1536",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default function CameraCapture({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [facingMode, setFacingMode] = useState("environment");
  const [permissionState, setPermissionState] = useState("loading"); // loading | granted | denied | error | insecure
  const [errorMsg, setErrorMsg] = useState("");

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (facing) => {
      stopStream();
      setPermissionState("loading");

      // Check if running on HTTPS or localhost
      const isSecureContext = window.isSecureContext;
      const isLocalhost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

      if (!isSecureContext && !isLocalhost) {
        setPermissionState("insecure");
        setErrorMsg(
          `Camera requires HTTPS or localhost. You're accessing via ${window.location.protocol}//${window.location.hostname}`,
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facing,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setPermissionState("granted");
        // Stream will be assigned to video element via onVideoRef callback
      } catch (err) {
        console.error("Camera error:", err);
        if (
          err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError"
        ) {
          setPermissionState("denied");
          setErrorMsg(
            "Camera access was denied. Please allow camera permission in your browser settings.",
          );
        } else if (
          err.name === "NotFoundError" ||
          err.name === "DevicesNotFoundError"
        ) {
          setPermissionState("error");
          setErrorMsg("No camera found on this device.");
        } else if (err.name === "NotReadableError") {
          setPermissionState("error");
          setErrorMsg("Camera is already in use by another application.");
        } else {
          setPermissionState("error");
          setErrorMsg("Could not access camera. Please try again.");
        }
      }
    },
    [stopStream],
  );

  useEffect(() => {
    startCamera(facingMode);
    return stopStream;
  }, []);

  const handleSwitchCamera = () => {
    const newFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(newFacing);
    startCamera(newFacing);
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    // Mirror the image if using front camera
    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `camera-${Date.now()}.jpg`, {
            type: "image/jpeg",
          });
          const previewUrl = URL.createObjectURL(blob);
          stopStream();
          onCapture(file, previewUrl);
        }
      },
      "image/jpeg",
      0.92,
    );
  };

  const handleClose = () => {
    stopStream();
    onClose();
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const previewUrl = URL.createObjectURL(file);
    stopStream();
    onCapture(file, previewUrl);
  };

  return (
    <div style={styles.overlay}>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: "none" }}
        onChange={handleFileSelect}
      />

      <div style={styles.header}>
        <button style={styles.closeBtn} onClick={handleClose}>
          ×
        </button>
        <span style={styles.headerText}>Camera</span>
        <button
          style={styles.switchBtn}
          onClick={handleSwitchCamera}
          title="Switch camera"
        >
          🔄
        </button>
      </div>

      {permissionState === "granted" ? (
        <>
          <div style={styles.videoContainer}>
            <video
              ref={(el) => {
                videoRef.current = el;
                if (
                  el &&
                  streamRef.current &&
                  el.srcObject !== streamRef.current
                ) {
                  el.srcObject = streamRef.current;
                  el.play().catch(() => {});
                }
              }}
              autoPlay
              playsInline
              muted
              style={{
                ...styles.video,
                transform: facingMode === "user" ? "scaleX(-1)" : "none",
              }}
            />
          </div>
          <div style={styles.controls}>
            <button
              style={styles.captureBtn}
              onClick={handleCapture}
              onMouseDown={(e) => {
                e.currentTarget.querySelector("div").style.transform =
                  "scale(0.9)";
              }}
              onMouseUp={(e) => {
                const inner = e.currentTarget.querySelector("div");
                if (inner) inner.style.transform = "scale(1)";
              }}
            >
              <div style={styles.captureBtnInner} />
            </button>
          </div>
        </>
      ) : permissionState === "loading" ? (
        <div style={styles.permissionScreen}>
          <div style={{ fontSize: 40 }}>📷</div>
          <p style={styles.permissionTitle}>Starting camera...</p>
          <p style={styles.permissionText}>
            Please allow camera access when prompted.
          </p>
        </div>
      ) : (
        <div style={styles.permissionScreen}>
          <div style={{ fontSize: 48 }}>📷</div>
          <p style={styles.permissionTitle}>
            {permissionState === "denied"
              ? "Camera Access Denied"
              : permissionState === "insecure"
                ? "HTTPS Required"
                : "Camera Unavailable"}
          </p>
          <p style={styles.permissionText}>{errorMsg}</p>
          {permissionState === "insecure" && (
            <p
              style={{ ...styles.permissionText, marginTop: -12, fontSize: 13 }}
            >
              💡 Try accessing via <strong>localhost:5173</strong> or use file
              upload instead
            </p>
          )}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {permissionState !== "insecure" && (
              <button
                style={styles.retryBtn}
                onClick={() => startCamera(facingMode)}
              >
                Try Again
              </button>
            )}
            {permissionState === "insecure" && (
              <button
                style={styles.retryBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                Choose File Instead
              </button>
            )}
            <button
              style={{
                ...styles.retryBtn,
                background: "rgba(255,255,255,0.15)",
              }}
              onClick={handleClose}
            >
              Go Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
