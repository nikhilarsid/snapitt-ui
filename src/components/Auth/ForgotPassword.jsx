import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { authApi } from "../../api/auth";
import InputField from "./InputField";
import { validateEmail, validatePassword } from "../../utils/validators";

const styles = {
  container: {
    maxWidth: 420,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "40px 36px",
    boxShadow: "0 4px 24px rgba(174, 21, 54, 0.08)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 20,
  },
  logo: {
    fontSize: 36,
    fontWeight: 800,
    color: "#ae1536",
    letterSpacing: -1,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  title: {
    fontSize: 18,
    fontWeight: 600,
    color: "#333",
    textAlign: "center",
    marginTop: -8,
  },
  subtitle: {
    fontSize: 13,
    color: "#8a7a7a",
    textAlign: "center",
    lineHeight: 1.6,
    marginTop: -12,
  },
  form: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  button: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: 10,
    background: "#ae1536",
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: "default",
  },
  link: {
    color: "#ae1536",
    fontWeight: 600,
    fontSize: 14,
    textDecoration: "none",
  },
  bottomCard: {
    background: "#fff",
    borderRadius: 16,
    padding: "18px 36px",
    textAlign: "center",
    fontSize: 14,
    color: "#666",
    boxShadow: "0 2px 12px rgba(174, 21, 54, 0.05)",
  },
  steps: {
    display: "flex",
    gap: 8,
    justifyContent: "center",
  },
  step: (active, done) => ({
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: done ? "#4caf50" : active ? "#ae1536" : "#e0d5d0",
    transition: "background 0.3s, transform 0.3s",
    transform: active ? "scale(1.2)" : "scale(1)",
  }),
  otpInput: {
    width: "100%",
    padding: "14px",
    border: "2px solid #e0d5d0",
    borderRadius: 10,
    fontSize: 24,
    textAlign: "center",
    letterSpacing: 10,
    fontWeight: 600,
    outline: "none",
    background: "#faf8f7",
    color: "#333",
    transition: "border-color 0.2s",
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #4caf50, #66bb6a)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 28,
    color: "#fff",
    margin: "0 auto",
  },
};

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInitiate = async (e) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    if (emailErr) {
      setErrors({ email: emailErr });
      return;
    }
    if (loading) return;
    setErrors({});
    setLoading(true);
    try {
      await authApi.forgotPasswordInit(email);
      toast.success("OTP sent to your email");
      setStep(2);
    } catch (err) {
      toast.error(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code.trim() || code.length < 4) {
      toast.error("Please enter a valid OTP");
      return;
    }
    if (loading) return;
    setLoading(true);
    try {
      await authApi.forgotPasswordVerify(email, code);
      toast.success("OTP verified!");
      setStep(3);
    } catch (err) {
      toast.error(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    const pwErr = validatePassword(newPassword);
    if (pwErr) {
      setErrors({ password: pwErr });
      return;
    }
    if (loading) return;
    setErrors({});
    setLoading(true);
    try {
      await authApi.forgotPasswordReset(email, code, newPassword);
      toast.success("Password reset successfully!");
      setStep(4);
    } catch (err) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <img src="/logo.png" alt="Logo" style={{ height: 44 }} />
        <div style={styles.steps}>
          <div style={styles.step(step === 1, step > 1)} />
          <div style={styles.step(step === 2, step > 2)} />
          <div style={styles.step(step === 3, step > 3)} />
        </div>

        {step === 1 && (
          <>
            <h2 style={styles.title}>Trouble logging in?</h2>
            <p style={styles.subtitle}>
              Enter your email and we'll send you an OTP to reset your password.
            </p>
            <form style={styles.form} onSubmit={handleInitiate}>
              <InputField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors({});
                }}
                placeholder="Enter your email"
                error={errors.email}
                autoComplete="email"
              />
              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...(loading ? styles.buttonDisabled : {}),
                }}
                disabled={loading}
                onMouseEnter={(e) => {
                  if (!loading) e.target.style.background = "#8c1029";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#ae1536";
                }}
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={styles.title}>Enter OTP</h2>
            <p style={styles.subtitle}>We sent a code to {email}</p>
            <form style={styles.form} onSubmit={handleVerify}>
              <input
                style={styles.otpInput}
                placeholder="000000"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength={6}
                onFocus={(e) => {
                  e.target.style.borderColor = "#ae1536";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e0d5d0";
                }}
              />
              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...(loading ? styles.buttonDisabled : {}),
                }}
                disabled={loading}
                onMouseEnter={(e) => {
                  if (!loading) e.target.style.background = "#8c1029";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#ae1536";
                }}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={styles.title}>New Password</h2>
            <p style={styles.subtitle}>
              Choose a strong password for your account
            </p>
            <form style={styles.form} onSubmit={handleReset}>
              <InputField
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setErrors({});
                }}
                placeholder="Enter new password"
                error={errors.password}
                autoComplete="new-password"
              />
              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...(loading ? styles.buttonDisabled : {}),
                }}
                disabled={loading}
                onMouseEnter={(e) => {
                  if (!loading) e.target.style.background = "#8c1029";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#ae1536";
                }}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {step === 4 && (
          <>
            <div style={styles.successIcon}>✓</div>
            <h2 style={styles.title}>Password Reset!</h2>
            <p style={styles.subtitle}>
              Your password has been reset successfully.
            </p>
            <Link
              to="/login"
              style={{
                ...styles.button,
                textAlign: "center",
                textDecoration: "none",
                display: "block",
              }}
            >
              Back to Sign In
            </Link>
          </>
        )}
      </div>

      <div style={styles.bottomCard}>
        Remember your password?{" "}
        <Link to="/login" style={styles.link}>
          Sign in
        </Link>
      </div>
    </div>
  );
}
