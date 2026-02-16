export const validateUsername = (username) => {
  if (!username) return "Username is required";
  if (username.length < 3) return "Username must be at least 3 characters";
  if (username.length > 20) return "Username must be at most 20 characters";
  if (!/^[a-zA-Z0-9_.-]+$/.test(username))
    return "Username can only contain letters, numbers, underscores, dots, and hyphens";
  return "";
};

export const validateDisplayName = (name) => {
  if (!name) return "Display name is required";
  if (name.length < 1) return "Display name must be at least 1 character";
  if (name.length > 50) return "Display name must be at most 50 characters";
  return "";
};

export const validateEmail = (email) => {
  if (!email) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Please enter a valid email address";
  return "";
};

export const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number";
  if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password))
    return "Password must contain at least one special character";
  return "";
};

export const validatePhone = (phone) => {
  if (!phone) return "";
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  if (!phoneRegex.test(phone)) return "Please enter a valid phone number";
  return "";
};
