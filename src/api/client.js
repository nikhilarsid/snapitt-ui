const BASE = import.meta.env.VITE_API_BASE_URL || "";

class ApiError extends Error {
  constructor(status, data) {
    super(data?.message || data?.error || "Something went wrong");
    this.status = status;
    this.code = data?.code || data?.error || "UNKNOWN";
    this.details = data?.details || null;
  }
}

async function request(url, options = {}) {
  const config = {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  };

  if (
    config.body &&
    typeof config.body === "object" &&
    !(config.body instanceof FormData)
  ) {
    config.body = JSON.stringify(config.body);
  }

  if (config.body instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  const res = await fetch(`${BASE}${url}`, config);

  if (res.status === 204 || res.headers.get("content-length") === "0") {
    if (!res.ok) throw new ApiError(res.status, {});
    return null;
  }

  const contentType = res.headers.get("content-type") || "";
  let data = null;

  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
  }

  if (!res.ok) throw new ApiError(res.status, data || {});
  return data;
}

export { ApiError };

export const api = {
  get: (url, opts) => request(url, { method: "GET", ...opts }),
  post: (url, body, opts) => request(url, { method: "POST", body, ...opts }),
  patch: (url, body, opts) => request(url, { method: "PATCH", body, ...opts }),
  delete: (url, opts) => request(url, { method: "DELETE", ...opts }),
};
