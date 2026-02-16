import { api } from "./client";

export const authApi = {
  signup: (data) => api.post("/v1/auth/signup", data),

  login: (data) => api.post("/v1/auth/login", data),

  googleLogin: (idToken) => api.post("/v1/auth/google", { idToken }),

  logout: () => api.post("/v1/auth/logout"),

  forgotPasswordInit: (email) =>
    api.post("/v1/auth/forgot-password/init", { email }),

  forgotPasswordVerify: (email, code) =>
    api.post("/v1/auth/forgot-password/verify", { email, code }),

  forgotPasswordReset: (email, code, newPassword) =>
    api.post("/v1/auth/forgot-password/reset", { email, code, newPassword }),
};
