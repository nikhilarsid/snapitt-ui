import React from "react";
import LoginForm from "../components/Auth/LoginForm";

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

export default function LoginPage() {
  return (
    <div style={styles.page}>
      <LoginForm />
    </div>
  );
}
