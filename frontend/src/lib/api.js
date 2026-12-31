const DEFAULT_DEV_API_URL = "http://localhost:5000/api";
const DEFAULT_PROD_API_URL = "https://qubix-lake.vercel.app/api";

function normalizeApiBaseUrl(rawUrl) {
  const fallback =
    process.env.NODE_ENV === "production"
      ? DEFAULT_PROD_API_URL
      : DEFAULT_DEV_API_URL;
  const trimmed = (rawUrl || "").trim().replace(/\/+$/, "");
  const base = trimmed || fallback;
  return base.endsWith("/api") ? base : `${base}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL
);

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

  const headers = {};
  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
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

// Auth APIs (HTTP-only cookie session)
export const authApi = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: true,
    }),
  logout: () => request("/auth/logout", { method: "POST", auth: true }),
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
