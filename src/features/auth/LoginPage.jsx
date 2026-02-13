import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import InputField from "./components/InputField";
import SocialButton from "./components/SocialButton";
import { validateUsername, validatePassword } from "./utils/validators";
import { login, googleLogin } from "./api/authService";

// SVG Logo Component based on the reference (Cross with dots)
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

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const validateUsernameField = (value) => validateUsername(value);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: [] }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    let fieldErrors = [];
    if (name === "username") fieldErrors = validateUsername(value);
    if (name === "password") fieldErrors = validatePassword(value);
    setErrors((prev) => ({ ...prev, [name]: fieldErrors }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");

    const usernameErrors = validateUsername(formData.username);
    const passwordErrors = validatePassword(formData.password);
    const newErrors = { username: usernameErrors, password: passwordErrors };
    setErrors(newErrors);
    setTouched({ username: true, password: true });

    // Check if there are any errors
    const hasAny = Object.values(newErrors).some(
      (arr) => arr && arr.length > 0,
    );

    if (hasAny) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setLoading(true);
      await login({
        usernameOrEmail: formData.username,
        password: formData.password,
      });

      toast.success("Login successful! Redirecting...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (error) {
      toast.error(
        error.message || "Login failed. Please check your credentials.",
      );
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      await googleLogin(credentialResponse.credential);
      toast.success("Google login successful! Redirecting...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (error) {
      toast.error(error.message || "Google login failed. Please try again.");
      console.error("Google login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google login failed. Please try again.");
  };

  // --- STYLES ---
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

  const headerStyle = {
    marginBottom: "30px",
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
  };

  const dividerStyle = {
    display: "flex",
    alignItems: "center",
    margin: "24px 0",
    fontSize: "12px",
    color: "#a0aec0",
  };

  const lineStyle = {
    flex: 1,
    height: "1px",
    backgroundColor: "#e2e8f0",
  };

  const formFooterStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    fontSize: "13px",
  };

  const linkStyle = {
    color: "#8b3d55", // Burgundy
    textDecoration: "none",
    fontWeight: "600",
    cursor: "pointer",
  };

  const loginBtnStyle = {
    width: "100%",
    backgroundColor: "#8b3d55", // Burgundy primary
    color: "#ffffff",
    padding: "14px",
    borderRadius: "8px",
    border: "none",
    fontWeight: "600",
    fontSize: "15px",
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(139, 61, 85, 0.2)",
  };

  const registerContainer = {
    marginTop: "24px",
    fontSize: "14px",
    color: "#718096",
  };

  return (
    <div style={pageContainer}>
      <div style={cardStyle}>
        {/* Header Section */}
        <div style={headerStyle}>
          <div style={{ marginBottom: "20px" }}>
            <Logo />
          </div>
          <h1 style={titleStyle}>Login to your Account</h1>
          <p style={subtitleStyle}>See what is going on with your business</p>
        </div>

        {/* Social Login Section */}
        <SocialButton
          onGoogleSuccess={handleGoogleSuccess}
          onGoogleError={handleGoogleError}
          text="Continue with Google"
        />

        {/* Divider */}
        <div style={dividerStyle}>
          <div style={lineStyle}></div>
          <span style={{ padding: "0 10px" }}>or Sign in with Username</span>
          <div style={lineStyle}></div>
        </div>


        {/* Form Section */}
        <form onSubmit={handleSubmit}>
          <InputField
            label="Username *"
            name="username"
            type="text"
            placeholder="your_username"
            value={formData.username}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.username}
            touched={touched.username}
          />

          <InputField
            label="Password *"
            name="password"
            type="password"
            placeholder="your_password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.password}
            touched={touched.password}
            showPasswordToggle
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />

          <div style={formFooterStyle}>
            <div />
            <a onClick={() => navigate("/forgot-password")} style={linkStyle}>
              Forgot Password?
            </a>
          </div>

          <button
            type="submit"
            style={loginBtnStyle}
            disabled={loading}
            onMouseOver={(e) => !loading && (e.target.style.opacity = "0.9")}
            onMouseOut={(e) => !loading && (e.target.style.opacity = "1")}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div style={registerContainer}>
          Not Registered Yet?{" "}
          <a onClick={() => navigate("/signup")} style={linkStyle}>
            Create an account
          </a>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
