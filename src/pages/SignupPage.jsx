import React from "react";
import SignupForm from "../components/Auth/SignupForm";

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

export default function SignupPage() {
  return (
    <div style={styles.page}>
      <SignupForm />
    </div>
  );
}
