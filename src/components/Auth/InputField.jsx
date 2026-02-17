import React, { useState } from "react";

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    width: "100%",
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    color: "#4a4a4a",
    marginBottom: 2,
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1.5px solid #e0d5d0",
    borderRadius: 10,
    fontSize: 14,
    background: "#faf8f7",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    color: "#333",
  },
  inputFocused: {
    borderColor: "#ae1536",
    boxShadow: "0 0 0 3px rgba(174, 21, 54, 0.1)",
  },
  inputError: {
    borderColor: "#e74c3c",
    boxShadow: "0 0 0 3px rgba(231, 76, 60, 0.1)",
  },
  error: {
    fontSize: 12,
    color: "#e74c3c",
    marginTop: 2,
    lineHeight: 1.4,
  },
  toggleBtn: {
    position: "absolute",
    right: 12,
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#ae1536",
    fontSize: 13,
    fontWeight: 600,
    padding: 0,
  },
};

export default function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
  maxLength,
  disabled,
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div style={styles.wrapper}>
      {label && <label style={styles.label}>{label}</label>}
      <div style={styles.inputWrapper}>
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          disabled={disabled}
          style={{
            ...styles.input,
            ...(focused ? styles.inputFocused : {}),
            ...(error ? styles.inputError : {}),
            ...(isPassword ? { paddingRight: 60 } : {}),
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && value && (
          <button
            type="button"
            style={styles.toggleBtn}
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && <span style={styles.error}>{error}</span>}
    </div>
  );
}
