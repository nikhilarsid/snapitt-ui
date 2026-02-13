import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputField from "./components/InputField";
import { validateEmail, validatePassword } from "./utils/validators";
import {
  forgotPasswordInit,
  forgotPasswordVerify,
  forgotPasswordReset,
} from "./api/authService";

const Logo = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="20" cy="20" r="3" fill="#333" />
    <circle cx="20" cy="10" r="3" fill="#333" />
    <circle cx="20" cy="30" r="3" fill="#333" />
    <circle cx="10" cy="20" r="3" fill="#333" />
    <circle cx="30" cy="20" r="3" fill="#333" />
    <path d="M20 5V35" stroke="#333" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 20H35" stroke="#333" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pageContainer = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "40px",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.04)",
    textAlign: "center",
  };

  const titleStyle = {
    fontSize: "26px",
    fontWeight: "700",
    color: "#2d3748",
    marginBottom: "8px",
  };

  const subtitleStyle = {
    fontSize: "14px",
    color: "#718096",
    marginBottom: "30px",
  };

  const btnStyle = {
    width: "100%",
    backgroundColor: "#8b3d55",
    color: "#ffffff",
    padding: "14px",
    borderRadius: "8px",
    border: "none",
    fontWeight: "600",
    marginTop: "20px",
    cursor: "pointer",
  };

  const linkStyle = {
    color: "#8b3d55",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "20px",
    display: "inline-block",
  };

  const handleStep1 = async (e) => {
    e.preventDefault();
    const emailErrors = validateEmail(email);
    if (emailErrors.length > 0) {
      setError(emailErrors[0]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      await forgotPasswordInit(email);
      setSuccess("OTP sent to your email. Check your inbox.");
      setTimeout(() => {
        setStep(2);
        setSuccess("");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await forgotPasswordVerify({ email, code: otp });
      setSuccess("OTP verified. Proceed to reset password.");
      setTimeout(() => {
        setStep(3);
        setSuccess("");
      }, 2000);
    } catch (err) {
      setError(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleStep3 = async (e) => {
    e.preventDefault();
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      setError(passwordErrors[0]);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await forgotPasswordReset({ email, code: otp, newPassword });
      setSuccess("Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageContainer}>
      <div style={cardStyle}>
        <div style={{ marginBottom: "20px" }}>
          <Logo />
        </div>
        <h1 style={titleStyle}>Reset Password</h1>
        <p style={subtitleStyle}>
          {step === 1 && "Enter your email to receive an OTP"}
          {step === 2 && "Enter the OTP sent to your email"}
          {step === 3 && "Create a new password"}
        </p>

        {error && (
          <div
            style={{
              padding: "12px",
              marginBottom: "16px",
              backgroundColor: "#fee",
              color: "#c33",
              borderRadius: "8px",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: "12px",
              marginBottom: "16px",
              backgroundColor: "#efe",
              color: "#3c3",
              borderRadius: "8px",
              fontSize: "13px",
            }}
          >
            {success}
          </div>
        )}

        {/* Step 1: Enter Email */}
        {step === 1 && (
          <form onSubmit={handleStep1}>
            <InputField
              label="Email *"
              name="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* Step 2: Enter OTP */}
        {step === 2 && (
          <form onSubmit={handleStep2}>
            <InputField
              label="OTP *"
              name="otp"
              type="text"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.slice(0, 6))}
              maxLength="6"
            />
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <form onSubmit={handleStep3}>
            <InputField
              label="New Password *"
              name="newPassword"
              type="password"
              placeholder="Create a strong password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              showPasswordToggle
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
            />
            <InputField
              label="Confirm Password *"
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button type="submit" style={btnStyle} disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <div style={{ marginTop: "24px", fontSize: "14px", color: "#718096" }}>
          Back to login?{" "}
          <span onClick={() => navigate("/login")} style={linkStyle}>
            Sign in
          </span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
