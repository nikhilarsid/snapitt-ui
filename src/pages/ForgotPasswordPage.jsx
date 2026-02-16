import React from "react";
import ForgotPassword from "../components/Auth/ForgotPassword";

const styles = {
  page: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #fdf6f0 0%, #f5ede8 100%)",
    padding: 20,
  },
};

export default function ForgotPasswordPage() {
  return (
    <div style={styles.page}>
      <ForgotPassword />
    </div>
  );
}
