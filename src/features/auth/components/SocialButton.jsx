import React from "react";
import { GoogleLogin } from "@react-oauth/google";

const SocialButton = ({
  onGoogleSuccess,
  onGoogleError,
  text = "Continue with Google",
}) => {
  return (
    <GoogleLogin
      onSuccess={onGoogleSuccess}
      onError={onGoogleError}
      text={text}
      size="large"
      width="350"
    />
  );
};

export default SocialButton;
