import type {
  AdminUser,
  CareerItem,
  MetricsDashboard,
  Post,
  Project,
  SiteProfile,
  TokenResponse,
} from "../types";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

const TOKEN_STORAGE_KEY = "harib_admin_jwt";

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/")) {
    return `${API_BASE_URL}${url}`;
  }
  return `${API_BASE_URL}/${url}`;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requiresAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (requiresAuth) {
    const token = getAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const detail =
      typeof data === "object" && data !== null && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Error HTTP ${response.status}`;
    throw new ApiError(response.status, detail);
  }

  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<TokenResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request<AdminUser>("/api/v1/auth/me", {}, true),
  changePassword: (current_password: string, new_password: string) =>
    request<{ message: string }>(
      "/api/v1/auth/password",
      {
        method: "PUT",
        body: JSON.stringify({ current_password, new_password }),
      },
      true
    ),

  // Profile
  getProfile: () => request<SiteProfile>("/api/v1/profile"),
  updateProfile: (payload: Partial<SiteProfile>) =>
    request<SiteProfile>(
      "/api/v1/admin/profile",
      { method: "PUT", body: JSON.stringify(payload) },
      true
    ),

  // Posts (Public & Admin)
  listPosts: (params?: { q?: string; tag?: string; featured?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set("q", params.q);
    if (params?.tag) query.set("tag", params.tag);
    if (params?.featured !== undefined) query.set("featured", String(params.featured));
    const qs = query.toString();
    return request<Post[]>(`/api/v1/posts${qs ? `?${qs}` : ""}`);
  },
  getPostBySlug: (slug: string) => request<Post>(`/api/v1/posts/${encodeURIComponent(slug)}`),
  listAdminPosts: () => request<Post[]>("/api/v1/admin/posts", {}, true),
  createPost: (payload: Partial<Post>) =>
    request<Post>("/api/v1/admin/posts", { method: "POST", body: JSON.stringify(payload) }, true),
  updatePost: (id: string, payload: Partial<Post>) =>
    request<Post>(
      `/api/v1/admin/posts/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      true
    ),
  deletePost: (id: string) =>
    request<void>(`/api/v1/admin/posts/${id}`, { method: "DELETE" }, true),
  syncPostStatic: (id: string) =>
    request<Post>(`/api/v1/admin/posts/${id}/sync-static`, { method: "POST" }, true),

  // Projects (Public & Admin)
  listProjects: (tech?: string) => {
    const qs = tech ? `?tech=${encodeURIComponent(tech)}` : "";
    return request<Project[]>(`/api/v1/projects${qs}`);
  },
  listAdminProjects: () => request<Project[]>("/api/v1/admin/projects", {}, true),
  createProject: (payload: Partial<Project>) =>
    request<Project>(
      "/api/v1/admin/projects",
      { method: "POST", body: JSON.stringify(payload) },
      true
    ),
  updateProject: (id: string, payload: Partial<Project>) =>
    request<Project>(
      `/api/v1/admin/projects/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      true
    ),
  deleteProject: (id: string) =>
    request<void>(`/api/v1/admin/projects/${id}`, { method: "DELETE" }, true),

  // Career (Public & Admin)
  listCareer: (category?: string) => {
    const qs = category && category !== "Todos" ? `?category=${encodeURIComponent(category)}` : "";
    return request<CareerItem[]>(`/api/v1/career${qs}`);
  },
  listAdminCareer: () => request<CareerItem[]>("/api/v1/admin/career", {}, true),
  createCareer: (payload: Partial<CareerItem>) =>
    request<CareerItem>(
      "/api/v1/admin/career",
      { method: "POST", body: JSON.stringify(payload) },
      true
    ),
  updateCareer: (id: string, payload: Partial<CareerItem>) =>
    request<CareerItem>(
      `/api/v1/admin/career/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      true
    ),
  deleteCareer: (id: string) =>
    request<void>(`/api/v1/admin/career/${id}`, { method: "DELETE" }, true),

  // Metrics & External Services
  trackEvent: (payload: {
    event_type: string;
    path: string;
    host?: string;
    referrer?: string;
    session_id: string;
    visitor_id: string;
    duration_ms?: number;
    scroll_depth?: number;
  }) =>
    fetch(`${API_BASE_URL}/api/v1/metrics/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined),

  getMetricsDashboard: (days = 14) =>
    request<MetricsDashboard>(`/api/v1/admin/metrics/dashboard?days=${days}`, {}, true),

  triggerFullStaticSync: () =>
    request<{
      profile: string | null;
      posts_synced: number;
      projects_synced: number;
      offline_fallback: boolean;
    }>("/api/v1/admin/static-sync/all", { method: "POST" }, true),

  // Media Uploads
  uploadImage: async (file: File): Promise<{ url: string; full_url: string }> => {
    const formData = new FormData();
    formData.append("file", file);
    return request<{ url: string; full_url: string }>(
      "/api/v1/admin/uploads/image",
      { method: "POST", body: formData },
      true
    );
  },
};
