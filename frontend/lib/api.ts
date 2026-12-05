// =============================================
// TECHGEEKSTUDIO — API CLIENT
// All backend calls go through this module
// =============================================

import { getBackendUrl } from "@/lib/backend";

// In the browser on production (static export): use same-origin relative path,
// the .htaccess routes /api/* → Laravel automatically.
// In the browser on local dev: use /backend which Next.js proxies to localhost:8010.
// On the server (SSR/ISR): call the backend directly.
function getApiBase(): string {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    if (hostname !== "localhost" && hostname !== "127.0.0.1") return "";
    return "/backend";
  }
  return getBackendUrl();
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: Record<string, unknown> | FormData;
  token?: string;
  signal?: AbortSignal;
  tags?: string[];
  revalidate?: number;
};

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, signal, tags, revalidate } = options;

  const headers: HeadersInit = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let bodyPayload: BodyInit | undefined;
  if (body instanceof FormData) {
    bodyPayload = body;
  } else if (body) {
    headers["Content-Type"] = "application/json";
    headers["Accept"] = "application/json";
    bodyPayload = JSON.stringify(body);
  } else {
    headers["Accept"] = "application/json";
  }

  const fetchOptions: RequestInit = {
    method,
    headers,
    body: bodyPayload,
    signal,
  };

  // Next.js ISR cache tags
  if (tags || revalidate !== undefined) {
    (fetchOptions as RequestInit & { next?: object }).next = {
      ...(tags ? { tags } : {}),
      ...(revalidate !== undefined ? { revalidate } : {}),
    };
  }

  const res = await fetch(`${getApiBase()}/api${endpoint}`, fetchOptions);

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Network error" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  // 204 No Content — return empty object rather than trying to parse empty body
  if (res.status === 204) return {} as T;

  return res.json();
}

// =============================================
// AUTH
// =============================================

export const auth = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    }),

  logout: (token: string) =>
    request("/auth/logout", { method: "POST", token }),

  me: (token: string) =>
    request<User>("/auth/me", { token }),
};

// =============================================
// PUBLIC — PAGES
// =============================================

export const pages = {
  get: (slug: string) =>
    request<PageContent>(`/pages/${slug}`, {
      tags: [`page-${slug}`],
      revalidate: 300,
    }),
};

// =============================================
// PUBLIC — BLOGS
// =============================================

export const blogs = {
  list: (params?: { page?: number; category?: string; search?: string; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.category) query.set("category", params.category);
    if (params?.search) query.set("search", params.search);
    if (params?.limit) query.set("limit", String(params.limit));
    return request<PaginatedResponse<Blog>>(`/blogs?${query}`, {
      tags: ["blogs"],
      revalidate: 60,
    });
  },

  get: (slug: string) =>
    request<Blog>(`/blogs/${slug}`, { tags: [`blog-${slug}`], revalidate: 60 }),

  featured: () =>
    request<Blog[]>("/blogs/featured", { tags: ["blogs-featured"], revalidate: 60 }),
};

// =============================================
// PUBLIC — PORTFOLIO
// =============================================

export const portfolio = {
  list: (params?: { service?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (params?.service) query.set("service", params.service);
    if (params?.page) query.set("page", String(params.page));
    return request<PaginatedResponse<PortfolioItem>>(`/portfolio?${query}`, {
      tags: ["portfolio"],
      revalidate: 300,
    });
  },

  get: (slug: string) =>
    request<PortfolioItem>(`/portfolio/${slug}`, {
      tags: [`portfolio-${slug}`],
      revalidate: 300,
    }),
};

// =============================================
// PUBLIC — LEADS (Contact Form)
// =============================================

export const leads = {
  submit: (data: LeadFormData) =>
    request<{ message: string }>("/leads", { method: "POST", body: data as unknown as Record<string, unknown> }),
};

// =============================================
// CHATBOT
// =============================================

export const chatbot = {
  message: (data: ChatMessage, signal?: AbortSignal) =>
    request<ChatResponse>("/chatbot/message", { method: "POST", body: data as unknown as Record<string, unknown>, signal }),
};

// =============================================
// DASHBOARD — BLOGS
// =============================================

export const dashboardBlogs = {
  list: (token: string, params?: { status?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.page) query.set("page", String(params.page));
    return request<PaginatedResponse<Blog>>(`/dashboard/blogs?${query}`, { token });
  },

  get: (token: string, id: number) =>
    request<Blog>(`/dashboard/blogs/${id}`, { token }),

  create: (token: string, data: Partial<Blog>) =>
    request<Blog>("/dashboard/blogs", { method: "POST", body: data as Record<string, unknown>, token }),

  update: (token: string, id: number, data: Partial<Blog>) =>
    request<Blog>(`/dashboard/blogs/${id}`, { method: "PUT", body: data as Record<string, unknown>, token }),

  delete: (token: string, id: number) =>
    request(`/dashboard/blogs/${id}`, { method: "DELETE", token }),

  aiGenerate: (token: string, keyword: string) =>
    request<Blog>("/dashboard/blogs/generate", { method: "POST", body: { keyword }, token }),

  publish: (token: string, id: number) =>
    request<Blog>(`/dashboard/blogs/${id}/publish`, { method: "POST", token }),

  schedule: (token: string, id: number, scheduledAt: string) =>
    request<Blog>(`/dashboard/blogs/${id}/schedule`, { method: "POST", body: { scheduled_at: scheduledAt }, token }),
};

// =============================================
// DASHBOARD — PORTFOLIO
// =============================================

export const dashboardPortfolio = {
  list: (token: string) =>
    request<PortfolioItem[]>("/dashboard/portfolio", { token }),

  create: (token: string, data: Partial<PortfolioItem>) =>
    request<PortfolioItem>("/dashboard/portfolio", { method: "POST", body: data as Record<string, unknown>, token }),

  update: (token: string, id: number, data: Partial<PortfolioItem>) =>
    request<PortfolioItem>(`/dashboard/portfolio/${id}`, { method: "PUT", body: data as Record<string, unknown>, token }),

  delete: (token: string, id: number) =>
    request(`/dashboard/portfolio/${id}`, { method: "DELETE", token }),

  reorder: (token: string, ids: number[]) =>
    request("/dashboard/portfolio/reorder", { method: "POST", body: { ids }, token }),
};

// =============================================
// DASHBOARD — PAGE CONTENT
// =============================================

export const dashboardPages = {
  list: (token: string) =>
    request<PageContent[]>("/dashboard/pages", { token }),

  get: (token: string, slug: string) =>
    request<PageContent>(`/dashboard/pages/${slug}`, { token }),

  update: (token: string, slug: string, sectionKey: string, value: unknown) =>
    request<PageContent>(`/dashboard/pages/${slug}`, {
      method: "PUT",
      body: { section_key: sectionKey, value },
      token,
    }),
};

// =============================================
// DASHBOARD — LEADS
// =============================================

export const dashboardLeads = {
  list: (token: string, params?: { status?: string; page?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.page) query.set("page", String(params.page));
    return request<PaginatedResponse<Lead>>(`/dashboard/leads?${query}`, { token });
  },

  update: (token: string, id: number, data: Partial<Lead>) =>
    request<Lead>(`/dashboard/leads/${id}`, { method: "PUT", body: data as Record<string, unknown>, token }),

  delete: (token: string, id: number) =>
    request(`/dashboard/leads/${id}`, { method: "DELETE", token }),
};

// =============================================
// DASHBOARD — SEO
// =============================================

export const dashboardSeo = {
  keywords: (token: string) =>
    request<Keyword[]>("/dashboard/seo/keywords", { token }),

  rankings: (token: string) =>
    request<KeywordRanking[]>("/dashboard/seo/rankings", { token }),

  quickWins: (token: string) =>
    request<KeywordRanking[]>("/dashboard/seo/quick-wins", { token }),

  strategy: (token: string) =>
    request<SeoStrategy>("/dashboard/seo/strategy", { token }),

  approveStrategy: (token: string, actionId: number, approved: boolean) =>
    request("/dashboard/seo/strategy/approve", { method: "POST", body: { action_id: actionId, approved }, token }),

  pagespeed: (token: string) =>
    request<PagespeedAudit[]>("/dashboard/seo/pagespeed", { token }),

  alerts: (token: string) =>
    request<SeoAlert[]>("/dashboard/seo/alerts", { token }),

  resolveAlert: (token: string, id: number) =>
    request(`/dashboard/seo/alerts/${id}/resolve`, { method: "POST", token }),

  contentQueue: (token: string) =>
    request<ContentQueueItem[]>("/dashboard/seo/content-queue", { token }),

  generateContent: (token: string, keyword: string) =>
    request<Blog>("/dashboard/seo/content-plan", { method: "POST", body: { keyword }, token }),
};

// =============================================
// DASHBOARD — ANALYTICS
// =============================================

export const dashboardAnalytics = {
  overview: (token: string, period = "30d") =>
    request<AnalyticsOverview>(`/dashboard/analytics/overview?period=${period}`, { token }),

  gsc: (token: string, from: string, to: string) =>
    request<GscData[]>(`/dashboard/analytics/gsc?from=${from}&to=${to}`, { token }),

  topPages: (token: string) =>
    request<TopPage[]>("/dashboard/analytics/top-pages", { token }),
};

// =============================================
// TYPES
// =============================================

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer";
}

export interface Blog {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  featured_image: string;
  author?: User;
  category?: BlogCategory;
  target_keyword: string;
  seo_title: string;
  seo_description: string;
  schema_markup?: object;
  reading_time: number;
  word_count: number;
  ai_generated: boolean;
  status: "draft" | "published" | "scheduled" | "ai_review";
  published_at?: string;
  scheduled_at?: string;
  tags?: string[];
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
}

export interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  client_name: string;
  industry: string;
  service_type: string;
  duration: string;
  results_metrics: ResultMetric[];
  thumbnail: string;
  hero_image: string;
  challenge: string;
  strategy: string;
  execution: string;
  results_detail: string;
  testimonial: { text: string; author: string };
  tags: string[];
  seo_title: string;
  seo_description: string;
  sort_order: number;
  status: "draft" | "published";
}

export interface ResultMetric {
  label: string;
  value: string;
}

export interface PageContent {
  id: number;
  slug: string;
  page_name: string;
  content_sections: Record<string, unknown>;
  seo_title: string;
  seo_description: string;
  og_image: string;
  updated_at: string;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  service_interest: string;
  budget_range: string;
  message: string;
  source_page: string;
  source_type: string;
  status: "new" | "contacted" | "proposal" | "won" | "lost";
  notes: string;
  created_at: string;
}

export interface LeadFormData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  service_interest?: string;
  budget_range?: string;
  message: string;
  source_page?: string;
  source_type?: string;
}

export interface ChatMessage {
  message: string;
  session_id: string;
  page_url: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface ChatResponse {
  reply: string;
  quick_replies: string[];
  lead_captured: boolean;
  lead_name?: string;
  /** Server detected buying intent — show the inline contact form. */
  capture?: boolean;
}

export interface Keyword {
  id: number;
  keyword: string;
  search_volume: number;
  difficulty: number;
  intent: string;
  target_page_url: string;
  priority: string;
  status: string;
}

export interface KeywordRanking {
  id: number;
  keyword: Keyword;
  position: number;
  previous_position: number;
  url: string;
  date: string;
}

export interface SeoStrategy {
  id: number;
  week_start: string;
  plan_json: {
    content_to_create: StrategyAction[];
    content_to_update: StrategyAction[];
    technical_fixes: StrategyAction[];
  };
  status: string;
}

export interface StrategyAction {
  id: number;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  approved?: boolean;
}

export interface PagespeedAudit {
  url: string;
  mobile_score: number;
  desktop_score: number;
  lcp: number;
  fid: number;
  cls: number;
  ttfb: number;
  audited_at: string;
}

export interface SeoAlert {
  id: number;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  page_url: string;
  message: string;
  resolved: boolean;
  created_at: string;
}

export interface ContentQueueItem {
  id: number;
  keyword: string;
  type: "new" | "update";
  priority: "high" | "medium" | "low";
  status: "queued" | "generating" | "review" | "published";
}

export interface AnalyticsOverview {
  total_clicks: number;
  total_impressions: number;
  avg_ctr: number;
  avg_position: number;
  keywords_ranked: number;
  active_leads: number;
}

export interface GscData {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  avg_position: number;
}

export interface TopPage {
  url: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// =============================================
// INVOICES (V2)
// =============================================

export interface InvoiceItem { description: string; qty: number; rate: number; amount: number; }
export interface Invoice {
  id: number; invoice_number: string; client_name: string; client_email: string;
  client_phone?: string; client_company?: string; items: InvoiceItem[];
  subtotal: number; tax_percent: number; tax_amount: number; discount: number; total: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  notes?: string; due_date?: string; sent_at?: string; paid_at?: string; created_at: string;
}

export const dashboardInvoices = {
  stats: (token: string) => request<Record<string, number>>("/dashboard/invoices/stats", { token }),
  list: (token: string, params?: { status?: string; search?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.search) q.set("search", params.search);
    if (params?.limit) q.set("limit", String(params.limit));
    return request<PaginatedResponse<Invoice>>(`/dashboard/invoices?${q}`, { token });
  },
  create: (token: string, data: Record<string, unknown>) =>
    request<Invoice>("/dashboard/invoices", { method: "POST", body: data, token }),
  update: (token: string, id: number, data: Record<string, unknown>) =>
    request<Invoice>(`/dashboard/invoices/${id}`, { method: "PUT", body: data, token }),
  destroy: (token: string, id: number) =>
    request<void>(`/dashboard/invoices/${id}`, { method: "DELETE", token }),
  send: (token: string, id: number) =>
    request<{ message: string }>(`/dashboard/invoices/${id}/send`, { method: "POST", token }),
};

// =============================================
// EMAIL AUTOMATION (V2)
// =============================================

export interface EmailCampaign {
  id: number; name: string; subject: string; html_body: string;
  status: string; segment: string; sent_count: number;
  open_count: number; click_count: number; scheduled_at?: string; sent_at?: string; created_at: string;
}

export const dashboardEmail = {
  stats: (token: string) => request<Record<string, number>>("/dashboard/email/stats", { token }),
  list: (token: string) => request<PaginatedResponse<EmailCampaign>>("/dashboard/email", { token }),
  create: (token: string, data: Record<string, unknown>) =>
    request<EmailCampaign>("/dashboard/email", { method: "POST", body: data, token }),
  destroy: (token: string, id: number) =>
    request<void>(`/dashboard/email/${id}`, { method: "DELETE", token }),
  dispatch: (token: string, id: number) =>
    request<{ message: string; sent: number }>(`/dashboard/email/${id}/send`, { method: "POST", token }),
  sendWelcome: (token: string, email: string, name: string) =>
    request<{ message: string }>("/dashboard/email/welcome", { method: "POST", body: { email, name }, token }),
};

// =============================================
// WHATSAPP (V2)
// =============================================

export const dashboardWhatsapp = {
  status: (token: string) => request<{ configured: boolean; leads_via_whatsapp: number }>("/dashboard/whatsapp/status", { token }),
  send: (token: string, to: string, message: string) =>
    request<{ success: boolean; message: string }>("/dashboard/whatsapp/send", { method: "POST", body: { to, message }, token }),
};

// =============================================
// MAILBOX (V2)
// =============================================

export interface MailAccountSummary {
  id: number; name: string; address: string; provider: string; username?: string | null;
  status: string; active: boolean; capabilities?: string[]; created_at?: string;
}

export interface MailFolder { name: string; mailbox: string; }
export interface MailMessage {
  uid: number; message_id?: string | null; subject: string; from: string; to: string;
  date?: string | null; seen: boolean; flagged: boolean; answered: boolean; size: number;
  body?: string; headers?: Record<string, string>;
}
export interface MailRule {
  id: number; mail_account_id: number; name: string; folder: string; from_contains?: string | null;
  subject_contains?: string | null; action: "mark_read" | "flag" | "move"; destination?: string | null;
  enabled: boolean; run_count: number; last_run_at?: string | null; last_error?: string | null;
}
export interface EmailReplyTriage { category: string; priority: string; skip_reply: boolean; confidence: number; reasons: string[]; suggested_action: string; }

export type MailReplyDraft = {
  id: number;
  subject: string;
  text_body?: string | null;
  to?: string[] | null;
  confidence?: number;
};

export const dashboardMail = {
  accounts: (token: string) => request<{ accounts: MailAccountSummary[] }>("/dashboard/mail/accounts", { token }),
  createAccount: (token: string, data: { name: string; address: string; provider: string; username: string; connection: Record<string, unknown>; active?: boolean }) =>
    request<{ account: MailAccountSummary }>("/dashboard/mail/accounts", { method: "POST", body: data, token }),
  updateAccount: (token: string, accountId: number, data: Record<string, unknown>) =>
    request<{ account: MailAccountSummary }>(`/dashboard/mail/accounts/${accountId}`, { method: "PUT", body: data, token }),
  testAccount: (token: string, accountId: number) =>
    request<{ result: { status: string; folders: number; message: string } }>(`/dashboard/mail/accounts/${accountId}/test`, { method: "POST", token }),
  testAllAccounts: (token: string) =>
    request<{ results: Array<{ id: number; address: string; status: string; folders: number; message: string }>; summary: { total: number; ready: number; error: number } }>("/dashboard/mail/accounts/test-all", { method: "POST", token }),
  folders: (token: string, accountId: number) => request<{ folders: MailFolder[] }>(`/dashboard/mail/accounts/${accountId}/folders`, { token }),
  messages: (token: string, accountId: number, params?: { folder?: string; search?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.folder) q.set("folder", params.folder);
    if (params?.search) q.set("search", params.search);
    if (params?.limit) q.set("limit", String(params.limit));
    return request<{ messages: MailMessage[] }>(`/dashboard/mail/accounts/${accountId}/messages?${q}`, { token });
  },
  message: (token: string, accountId: number, uid: number, folder = "INBOX") =>
    request<{ message: MailMessage }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}?folder=${encodeURIComponent(folder)}`, { token }),
  triage: (token: string, accountId: number, uid: number, folder = "INBOX") =>
    request<{ triage: EmailReplyTriage }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}/triage?folder=${encodeURIComponent(folder)}`, { method: "POST", token }),
  replyDraft: (token: string, accountId: number, uid: number, folder = "INBOX") =>
    request<{ draft: MailReplyDraft | null; message: string; triage: EmailReplyTriage }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}/reply-draft?folder=${encodeURIComponent(folder)}`, { method: "POST", token }),
  flags: (token: string, accountId: number, uid: number, data: { folder?: string; seen?: boolean; flagged?: boolean; answered?: boolean }) =>
    request<{ message: string }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}/flags`, { method: "PATCH", body: data, token }),
  move: (token: string, accountId: number, uid: number, folder: string, destination: string) =>
    request<{ message: string }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}/move`, { method: "POST", body: { folder, destination }, token }),
  remove: (token: string, accountId: number, uid: number, folder: string) =>
    request<{ message: string }>(`/dashboard/mail/accounts/${accountId}/messages/${uid}?folder=${encodeURIComponent(folder)}`, { method: "DELETE", token }),
  send: (token: string, accountId: number, data: { to: string; cc?: string; subject: string; html_body?: string; text_body?: string; from_name?: string }) =>
    request<{ message: string }>(`/dashboard/mail/accounts/${accountId}/send`, { method: "POST", body: data, token }),
  rules: (token: string, accountId: number) =>
    request<{ rules: MailRule[] }>(`/dashboard/mail/accounts/${accountId}/rules`, { token }),
  createRule: (token: string, accountId: number, data: Partial<MailRule>) =>
    request<{ rule: MailRule }>(`/dashboard/mail/accounts/${accountId}/rules`, { method: "POST", body: data, token }),
  updateRule: (token: string, accountId: number, ruleId: number, data: Partial<MailRule>) =>
    request<{ rule: MailRule }>(`/dashboard/mail/accounts/${accountId}/rules/${ruleId}`, { method: "PUT", body: data, token }),
  deleteRule: (token: string, accountId: number, ruleId: number) =>
    request<{ message: string }>(`/dashboard/mail/accounts/${accountId}/rules/${ruleId}`, { method: "DELETE", token }),
  runRule: (token: string, accountId: number, ruleId: number, limit = 50) =>
    request<{ result: { matched: number; processed: number; action: string } }>(`/dashboard/mail/accounts/${accountId}/rules/${ruleId}/run`, { method: "POST", body: { limit }, token }),
};
