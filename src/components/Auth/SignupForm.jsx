import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import InputField from "./InputField";
import SocialButton from "./SocialButton";
import {
  validateUsername,
  validateDisplayName,
  validateEmail,
  validatePassword,
} from "../../utils/validators";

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
    gap: 16,
  },
  logo: {
    fontSize: 36,
    fontWeight: 800,
    color: "#ae1536",
    letterSpacing: -1,
    marginBottom: 0,
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  subtitle: {
    color: "#8a7a7a",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 1.5,
    marginTop: -8,
  },
  form: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 10,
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
    transition: "background 0.2s, transform 0.1s",
    marginTop: 4,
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
  hint: {
    fontSize: 11,
    color: "#a09090",
    lineHeight: 1.5,
    textAlign: "center",
  },
};

export default function SignupForm() {
  const { signup, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const validate = () => {
    const e = {};
    const nameErr = validateDisplayName(form.name);
    const usernameErr = validateUsername(form.username);
    const emailErr = validateEmail(form.email);
    const passwordErr = validatePassword(form.password);
    if (nameErr) e.name = nameErr;
    if (usernameErr) e.username = usernameErr;
    if (emailErr) e.email = emailErr;
    if (passwordErr) e.password = passwordErr;
    return e;
  };

  const isValid = form.name && form.username && form.email && form.password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setLoading(true);
    setFormError("");
    try {
      await signup(form);
      toast.success("Account created successfully!");
      navigate("/setup-profile", { replace: true });
      await refreshUser();
    } catch (err) {
      const msg = err.message || "Signup failed";
      if (
        msg.toLowerCase().includes("email") &&
        (msg.toLowerCase().includes("exists") ||
          msg.toLowerCase().includes("taken") ||
          msg.toLowerCase().includes("already"))
      ) {
        setErrors((prev) => ({ ...prev, email: msg }));
      } else if (
        msg.toLowerCase().includes("username") &&
        (msg.toLowerCase().includes("exists") ||
          msg.toLowerCase().includes("taken") ||
          msg.toLowerCase().includes("already"))
      ) {
        setErrors((prev) => ({ ...prev, username: msg }));
      } else {
        setFormError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    if (formError) setFormError("");
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <img
          src="/logo.png"
          alt="Logo"
          style={{ height: 44, marginBottom: 0 }}
        />
        <p style={styles.subtitle}>
          Sign up to see photos and videos from your friends.
        </p>

        <SocialButton
          onSuccess={() => toast.success("Welcome!")}
          onError={(msg) => toast.error(msg)}
        />

        <form style={styles.form} onSubmit={handleSubmit}>
          <InputField
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="Enter your email"
            error={errors.email}
            autoComplete="email"
          />
          <InputField
            label="Full Name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Enter your full name"
            error={errors.name}
            autoComplete="name"
          />
          <InputField
            label="Username"
            value={form.username}
            onChange={(e) =>
              updateField("username", e.target.value.toLowerCase())
            }
            placeholder="Choose a username"
            error={errors.username}
            autoComplete="username"
          />
          <InputField
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            placeholder="Create a password"
            error={errors.password}
            autoComplete="new-password"
          />

          <p style={styles.hint}>
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>

          {formError && (
            <div
              style={{
                color: "#ed4956",
                fontSize: 13,
                textAlign: "center",
                padding: "8px 12px",
                background: "#fef0f0",
                borderRadius: 8,
              }}
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(!isValid || loading ? styles.buttonDisabled : {}),
            }}
            disabled={!isValid || loading}
            onMouseEnter={(e) => {
              if (isValid && !loading) e.target.style.background = "#8c1029";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#ae1536";
            }}
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>
      </div>

      <div style={styles.bottomCard}>
        Have an account?{" "}
        <Link to="/login" style={styles.link}>
          Sign in
        </Link>
      </div>
    </div>
  );
}
