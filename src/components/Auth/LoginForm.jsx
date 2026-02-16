import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import InputField from "./InputField";
import SocialButton from "./SocialButton";
import { validateEmail } from "../../utils/validators";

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
    boxShadow: "0 4px 24px rgba(139, 61, 85, 0.08)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 20,
  },
  logo: {
    fontSize: 36,
    fontWeight: 800,
    color: "#8b3d55",
    letterSpacing: -1,
    marginBottom: 4,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  subtitle: {
    fontSize: 14,
    color: "#8a7a7a",
    textAlign: "center",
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
    background: "#8b3d55",
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s, transform 0.1s",
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: "default",
  },
  link: {
    color: "#8b3d55",
    fontWeight: 600,
    fontSize: 14,
    textDecoration: "none",
  },
  forgotLink: {
    color: "#8b3d55",
    fontSize: 13,
    textAlign: "center",
    textDecoration: "none",
    fontWeight: 500,
  },
  bottomCard: {
    background: "#fff",
    borderRadius: 16,
    padding: "18px 36px",
    textAlign: "center",
    fontSize: 14,
    color: "#666",
    boxShadow: "0 2px 12px rgba(139, 61, 85, 0.05)",
  },
};

export default function LoginForm() {
  const { login } = useAuth();
  const [form, setForm] = useState({ usernameOrEmail: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isValid = form.usernameOrEmail.trim() && form.password.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || loading) return;

    const fieldErrors = {};
    if (!form.usernameOrEmail.trim())
      fieldErrors.usernameOrEmail = "Email or username is required";
    if (!form.password) fieldErrors.password = "Password is required";
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await login(form);
      toast.success("Welcome back!");
    } catch (err) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>Snappit</h1>
        <p style={styles.subtitle}>Sign in to your account</p>

        <form style={styles.form} onSubmit={handleSubmit}>
          <InputField
            label="Email or Username"
            type="text"
            value={form.usernameOrEmail}
            onChange={(e) => updateField("usernameOrEmail", e.target.value)}
            placeholder="Enter email or username"
            error={errors.usernameOrEmail}
            autoComplete="username"
          />
          <InputField
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            placeholder="Enter your password"
            error={errors.password}
            autoComplete="current-password"
          />
          <button
            type="submit"
            style={{
              ...styles.button,
              ...(!isValid || loading ? styles.buttonDisabled : {}),
            }}
            disabled={!isValid || loading}
            onMouseEnter={(e) => {
              if (isValid && !loading) e.target.style.background = "#7a3349";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#8b3d55";
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <Link to="/forgot-password" style={styles.forgotLink}>
          Forgot password?
        </Link>

        <SocialButton
          onSuccess={() => toast.success("Welcome!")}
          onError={(msg) => toast.error(msg)}
        />
      </div>

      <div style={styles.bottomCard}>
        Don't have an account?{" "}
        <Link to="/signup" style={styles.link}>
          Sign up
        </Link>
      </div>
    </div>
  );
}
