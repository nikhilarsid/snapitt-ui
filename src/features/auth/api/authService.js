/**
 * Authentication API Service
 * Handles all auth-related API calls to Spring Boot backend
 */

const API_BASE_URL = "http://localhost:8080/api/v1/auth";

/**
 * Signup API
 * @param {Object} data - { username, email, password }
 * @returns {Promise<Object>} User data + cookie
 */
export const signup = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // Include cookies in request
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        // Use the message field from the server response
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        // If JSON parsing fails, use the text response or status
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Signup error:", error);
    throw error;
  }
};

/**
 * Login API
 * @param {Object} data - { usernameOrEmail, password }
 * @returns {Promise<Object>} User data + cookie
 */
export const login = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // Include cookies in request
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

/**
 * Logout API
 * @returns {Promise<void>}
 */
export const logout = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
};

/**
 * Google Login API
 * @param {string} idToken - Google ID token
 * @returns {Promise<Object>} User data + cookie
 */
export const googleLogin = async (idToken) => {
  try {
    const response = await fetch(`${API_BASE_URL}/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ idToken }),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
};

/**
 * Forgot Password - Step 1: Initialize (Send OTP)
 * @param {string} email - User email
 * @returns {Promise<void>}
 */
export const forgotPasswordInit = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/forgot-password/init`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Forgot password init error:", error);
    throw error;
  }
};

/**
 * Forgot Password - Step 2: Verify OTP
 * @param {Object} data - { email, code }
 * @returns {Promise<Object>} Verification status
 */
export const forgotPasswordVerify = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/forgot-password/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Forgot password verify error:", error);
    throw error;
  }
};

/**
 * Forgot Password - Step 3: Reset Password
 * @param {Object} data - { email, code, newPassword }
 * @returns {Promise<Object>} Reset status
 */
export const forgotPasswordReset = async (data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/forgot-password/reset`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const text = await response.text();
      let errorMessage = `Server Error: ${response.status}`;

      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorMessage;
      } catch (parseError) {
        errorMessage = text || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error("Forgot password reset error:", error);
    throw error;
  }
};
