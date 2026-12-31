const DEFAULT_DEV_API_URL = "http://localhost:5000/api";
const DEFAULT_PROD_API_URL = "https://qubix-nu.vercel.app/api";
const TOKEN_STORAGE_KEY = "qubix_admin_token";

let memoryToken = null;

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}

function normalizeUrlPath(rawUrl) {
  const trimmed = (rawUrl || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  // Collapse any duplicate trailing /api segments and append /api once
  const withoutApi = trimmed.replace(/(\/api)+$/i, "");
  return `${withoutApi}/api`;
}

function resolveApiBaseUrl(rawUrl) {
  const normalized = normalizeUrlPath(rawUrl);
  const isProdEnv = process.env.NODE_ENV === "production";

  if (typeof window !== "undefined") {
    const isBrowserLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    // On a deployed non-localhost origin (e.g. qubix.afsalt.in, qubixin.vercel.app), never call localhost
    if (!isBrowserLocalhost) {
      if (!normalized || isLocalhostUrl(normalized)) {
        return DEFAULT_PROD_API_URL;
      }
      return normalized;
    }

    return normalized || DEFAULT_DEV_API_URL;
  }

  // Server / build time
  if (isProdEnv) {
    if (!normalized || isLocalhostUrl(normalized)) {
      return DEFAULT_PROD_API_URL;
    }
    return normalized;
  }

  return normalized || DEFAULT_DEV_API_URL;
}

export const API_BASE_URL = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

function getStoredToken() {
  if (memoryToken) return memoryToken;
  if (typeof window === "undefined") return null;
  try {
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) memoryToken = token;
    return token;
  } catch {
    return null;
  }
}

function setStoredToken(token) {
  memoryToken = token || null;
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private browsing / restricted storage)
  }
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const { method = "GET", body, isFormData = false, auth = false } = options;

  const baseUrl = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);
  const headers = {};
  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: isFormData
        ? body
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      credentials: auth ? "include" : "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Unable to reach the QUBIX server. Please try again in a moment.",
      0
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    if (auth && response.status === 401) {
      setStoredToken(null);
    }
    const fallbackMessage =
      response.status === 413
        ? "Upload is too large for the server limit (max 4 MB per request)."
        : `Request failed (${response.status}).`;
    throw new ApiError(
      data?.message || fallbackMessage,
      response.status,
      data
    );
  }

  return data;
}

// Public APIs
export const publicApi = {
  getProjects: (category) => {
    const query =
      category && category !== "ALL"
        ? `?category=${encodeURIComponent(category)}`
        : "";
    return request(`/projects${query}`);
  },
  getFeaturedProjects: () => request("/projects/featured"),
  getProjectBySlug: (slug) =>
    request(`/projects/${encodeURIComponent(slug)}`),
  submitContact: (payload) =>
    request("/contact", { method: "POST", body: payload }),
};

// Auth APIs (HTTP-only cookie + Bearer token fallback for cross-origin browsers)
export const authApi = {
  login: async (email, password) => {
    const data = await request("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: true,
    });
    if (data?.token) {
      setStoredToken(data.token);
    }
    return data;
  },
  logout: async () => {
    try {
      return await request("/auth/logout", { method: "POST", auth: true });
    } finally {
      setStoredToken(null);
    }
  },
  me: () => request("/auth/me", { auth: true }),
};

// Protected Admin APIs
export const adminApi = {
  listProjects: () => request("/admin/projects", { auth: true }),
  getProject: (id) =>
    request(`/admin/projects/${encodeURIComponent(id)}`, { auth: true }),
  createProject: (payload) =>
    request("/admin/projects", { method: "POST", body: payload, auth: true }),
  updateProject: (id, payload) =>
    request(`/admin/projects/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: payload,
      auth: true,
    }),
  deleteProject: (id) =>
    request(`/admin/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),
  toggleProjectStatus: (id, published) =>
    request(`/admin/projects/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: { published },
      auth: true,
    }),
  toggleProjectFeatured: (id, featured) =>
    request(`/admin/projects/${encodeURIComponent(id)}/featured`, {
      method: "PATCH",
      body: { featured },
      auth: true,
    }),
  uploadCover: (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/admin/upload/cover", {
      method: "POST",
      body: formData,
      isFormData: true,
      auth: true,
    });
  },
  uploadGallery: (files) => {
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }
    return request("/admin/upload/gallery", {
      method: "POST",
      body: formData,
      isFormData: true,
      auth: true,
    });
  },
  listInquiries: (params = {}) => {
    const sp = new URLSearchParams();
    if (params.page) sp.set("page", String(params.page));
    if (params.limit) sp.set("limit", String(params.limit));
    if (params.status && params.status !== "ALL") sp.set("status", params.status);
    if (params.q) sp.set("q", params.q);
    if (params.sort) sp.set("sort", params.sort);
    const qs = sp.toString();
    return request(`/admin/inquiries${qs ? `?${qs}` : ""}`, { auth: true });
  },
  getInquiry: (id) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, { auth: true }),
  updateInquiry: (id, payload) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: payload,
      auth: true,
    }),
  deleteInquiry: (id) =>
    request(`/admin/inquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),
};
