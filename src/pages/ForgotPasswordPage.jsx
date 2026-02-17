import React from "react";
import ForgotPassword from "../components/Auth/ForgotPassword";

const styles = {
  page: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    background: "#fff",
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
