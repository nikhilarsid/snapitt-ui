import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import InputField from "./components/InputField";
import SocialButton from "./components/SocialButton";
import {
  validateUsername,
  validateDisplayName,
  validatePassword,
  validateEmail,
} from "./utils/validators";
import { signup, googleLogin } from "./api/authService";

// Reusing the logo component or import it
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

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((p) => ({ ...p, [name]: true }));
    let fieldErrors = [];
    if (name === "username") fieldErrors = validateUsername(value);
    if (name === "name") fieldErrors = validateDisplayName(value);
    if (name === "password") fieldErrors = validatePassword(value);
    if (name === "email") fieldErrors = validateEmail(value);
    setErrors((p) => ({ ...p, [name]: fieldErrors }));
  };

  const handleTogglePassword = () => setShowPassword((s) => !s);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      await googleLogin(credentialResponse.credential);
      toast.success("Google signup successful! Redirecting...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (error) {
      toast.error(error.message || "Google signup failed. Please try again.");
      console.error("Google signup error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Google signup failed. Please try again.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");

    const nameErrors = validateDisplayName(formData.name);
    const usernameErrors = validateUsername(formData.username);
    const emailErrors = validateEmail(formData.email);
    const passwordErrors = validatePassword(formData.password);

    const newErrors = {
      name: nameErrors,
      username: usernameErrors,
      email: emailErrors,
      password: passwordErrors,
    };

    setErrors(newErrors);
    setTouched({ name: true, username: true, email: true, password: true });

    const hasAny = Object.values(newErrors).some(
      (arr) => arr && arr.length > 0,
    );
    if (hasAny) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setLoading(true);
      await signup({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      toast.success("Account created successfully! Redirecting...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      toast.error(error.message || "Signup failed. Please try again.");
      console.error("Signup error:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- STYLES (Same as Login for consistency) ---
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

  const btnStyle = {
    width: "100%",
    backgroundColor: "#8b3d55",
    color: "#ffffff",
    padding: "14px",
    borderRadius: "8px",
    border: "none",
    fontWeight: "600",
    marginTop: "10px",
    cursor: "pointer",
  };

  return (
    <div style={pageContainer}>
      <div style={cardStyle}>
        <div style={{ marginBottom: "20px" }}>
          <Logo />
        </div>
        <h1
          style={{
            fontSize: "26px",
            fontWeight: "700",
            color: "#2d3748",
            marginBottom: "8px",
          }}
        >
          Create an Account
        </h1>
        <p style={{ fontSize: "14px", color: "#718096", marginBottom: "30px" }}>
          Join us to start your journey
        </p>

        <SocialButton
          text="Sign up with Google"
          onGoogleSuccess={handleGoogleSuccess} // ✅ ADD THIS
          onGoogleError={handleGoogleError}     // ✅ ADD THIS
        />
        <div style={{ margin: "24px 0", fontSize: "12px", color: "#a0aec0" }}>
          or Sign up with Username
        </div>


        <form onSubmit={handleSubmit}>
          <InputField
            label="Name *"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.name}
            touched={touched.name}
            required
          />

          <InputField
            label="Username *"
            name="username"
            placeholder="your_username"
            value={formData.username}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.username}
            touched={touched.username}
            required
          />

          <InputField
            label="Email *"
            name="email"
            type="email"
            placeholder="email@example.com"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.email}
            touched={touched.email}
            required
          />

          <InputField
            label="Password *"
            name="password"
            type="password"
            placeholder="Create a strong password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            errors={errors.password}
            touched={touched.password}
            showPasswordToggle
            showPassword={showPassword}
            onTogglePassword={handleTogglePassword}
            required
          />

          <button type="submit" style={btnStyle} disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div style={{ marginTop: "24px", fontSize: "14px", color: "#718096" }}>
          Already have an account?{" "}
          <a
            onClick={() => navigate("/login")}
            style={{ color: "#8b3d55", fontWeight: "600", cursor: "pointer" }}
          >
            Log in
          </a>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
