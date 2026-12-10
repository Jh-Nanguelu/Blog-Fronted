export interface AdminUser {
  id: string;
  name: string;
  email: string;
  is_admin: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AdminUser;
}

export interface SiteProfile {
  id: number;
  owner_name: string;
  site_title: string;
  role_title: string;
  availability_badge: string;
  bio: string;
  avatar_url: string;
  skills: string[];
  location: string;
  github_url?: string | null;
  linkedin_url?: string | null;
  contact_email?: string | null;
  static_sync_status: string;
  last_synced_at?: string | null;
  updated_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  cover_image?: string | null;
  tags: string[];
  reading_time_minutes: number;
  is_published: boolean;
  is_featured: boolean;
  author_name: string;
  static_page_id?: string | null;
  static_build_id?: string | null;
  static_sync_status: string;
  last_synced_at?: string | null;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description_html: string;
  cover_image?: string | null;
  technologies: string[];
  github_url?: string | null;
  demo_url?: string | null;
  status: string;
  year: string;
  is_featured: boolean;
  display_order: number;
  static_page_id?: string | null;
  static_sync_status: string;
  created_at: string;
  updated_at: string;
}

export type CareerCategory = "Estudios" | "Experiencia" | "Certificaciones" | "Cursos";

export interface CareerItem {
  id: string;
  category: CareerCategory;
  title: string;
  organization: string;
  location?: string | null;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description_html: string;
  skills: string[];
  credential_url?: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ExternalServiceHealth {
  service: string;
  url: string;
  status: "online" | "offline" | "degraded" | string;
  latency_ms?: number | null;
  detail?: string | null;
  checked_at: string;
}

export interface MetricsDashboard {
  source: string;
  days: number;
  total_pageviews: number;
  total_sessions: number;
  unique_visitors: number;
  avg_reading_time_seconds: number;
  daily_series: Array<{ date: string; pageviews: number; sessions: number }>;
  top_routes: Array<{ path: string; views: number }>;
  top_referrers: Array<{ referrer: string; views: number }>;
  services_health: ExternalServiceHealth[];
  content_counts: {
    posts_total: number;
    posts_published: number;
    projects_total: number;
    career_total: number;
  };
}
