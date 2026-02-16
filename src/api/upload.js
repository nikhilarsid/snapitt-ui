import { api } from "./client";

const BASE = import.meta.env.VITE_API_BASE_URL || "";

export const uploadApi = {
  /**
   * Upload a file to the server.
   * Returns { url: "http://<host>/uploads/<uuid>.<ext>" }
   * The returned URL is absolute so it can be stored directly as mediaUrl.
   */
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const result = await api.post("/api/v1/upload", formData);
    // Prepend backend base URL so the stored URL is absolute & works everywhere
    return { ...result, url: BASE + result.url };
  },
};
