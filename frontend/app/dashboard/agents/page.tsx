"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Agent {
  agent_key: string;
  name: string;
  description: string;
  category: string;
  schedule: string;
  enabled: boolean;
  last_run_at: string | null;
  last_status: "success" | "failed" | "running" | "skipped" | null;
  last_summary: string | null;
  next_run_in: string;
  run_count: number;
  success_count: number;
  fail_count: number;
  fail_streak?: number;
  retry_limit?: number;
  health_status?: string;
  success_rate?: number | null;
  config: Record<string, unknown>;
  autonomy?: "A" | "B" | "C";
  capabilities?: string[];
  capability_profile?: {
    permissions?: string[];
    autonomy?: "A" | "B" | "C";
    handles_tasks?: boolean;
    event_driven?: boolean;
    role?: string | null;
    department?: string | null;
    retry_limit?: number;
  } | null;
  health?: "healthy" | "attention" | "disabled";
}

interface LogEntry {
  agent_key: string;
  level: "info" | "warning" | "error" | "success";
  message: string;
  context: Record<string, unknown> | null;
  run_id: string;
  created_at: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SCHEDULE_LABELS: Record<string, string> = {
  every_5min:  "Every 5 min",
  every_15min: "Every 15 min",
  every_30min: "Every 30 min",
  hourly:      "Hourly",
  every_6h:    "Every 6h",
  daily:       "Daily",
  weekly:      "Weekly",
};

const STATUS_COLOR: Record<string, string> = {
  success: "#2563EB",
  failed:  "#7C3AED",
  running: "#4338CA",
  skipped: "#8888AA",
};

const LEVEL_COLOR: Record<string, string> = {
  info:    "#8888AA",
  success: "#2563EB",
  warning: "#FF9D00",
  error:   "#7C3AED",
};

const CATEGORY_ICON: Record<string, string> = {
  sales:              "🎯",
  content:            "📝",
  finance:            "💰",
  operations:         "📊",
  seo:                "🔍",
  marketing:          "📱",
  support:            "💬",
  account_management: "👥",
};

// ─── Agent Config Schema ──────────────────────────────────────────────────────
// Defines which fields are configurable per agent key, their labels, types, and constraints.
// boolean type renders as a labelled checkbox toggle.

type FieldType = "number" | "email" | "tel" | "text" | "boolean";
interface FieldDef {
  key:         string;
  label:       string;
  type:        FieldType;
  min?:        number;
  max?:        number;
  hint?:       string;
  placeholder?: string;
  boolDefault?: boolean; // default value for boolean fields
}

const AGENT_CONFIG_SCHEMA: Record<string, FieldDef[]> = {
  // ── Original 8 agents ───────────────────────────────────────────────────────
  lead_nurture: [
    { key: "delay_hours_min", label: "Min delay before first nurture email (hours)", type: "number", min: 0, max: 72,  placeholder: "2" },
    { key: "delay_hours_max", label: "Max delay before first nurture email (hours)", type: "number", min: 1, max: 168, placeholder: "12" },
    { key: "max_per_run",     label: "Max leads to nurture per run",                 type: "number", min: 1, max: 100, placeholder: "20" },
  ],
  stale_lead_reactivation: [
    { key: "stale_days", label: "Days of inactivity before reactivation attempt", type: "number", min: 7, max: 90, placeholder: "21" },
    { key: "max_per_run", label: "Max leads to reactivate per run",                type: "number", min: 1, max: 50, placeholder: "15" },
  ],
  weekly_analytics: [
    { key: "report_email", label: "Weekly analytics report recipient", type: "email", placeholder: "you@techgeekstudio.com" },
  ],
  seo_content_gap: [
    { key: "report_email", label: "SEO content gap report recipient", type: "email", placeholder: "you@techgeekstudio.com" },
  ],
  lead_scoring_refresh: [
    { key: "alert_phone", label: "WhatsApp alert phone (hot lead notifications)", type: "tel", hint: "Include country code — e.g. 919354223369", placeholder: "919354223369" },
  ],
  social_auto_publish: [
    { key: "max_per_run", label: "Max posts to auto-publish per run", type: "number", min: 1, max: 20, placeholder: "10" },
  ],
  content_scheduler: [
    { key: "max_per_run", label: "Max posts to schedule per run", type: "number", min: 1, max: 50, placeholder: "10" },
  ],
  invoice_collection: [], // thresholds are hardcoded — no user-configurable fields

  // ── AGENT-01: Lead Qualifier ────────────────────────────────────────────────
  lead_qualifier: [
    { key: "delay_min",   label: "Min minutes after lead creation before qualifying", type: "number", min: 0, max: 60,  placeholder: "1" },
    { key: "max_per_run", label: "Max leads to qualify per run",                      type: "number", min: 1, max: 50,  placeholder: "15" },
  ],

  // ── AGENT-02: Proposal Generator ───────────────────────────────────────────
  proposal_generator: [
    { key: "auto_send",   label: "Auto-send proposals (otherwise saved as drafts)", type: "boolean", boolDefault: false },
    { key: "max_per_run", label: "Max proposals to generate per run",               type: "number", min: 1, max: 20,  placeholder: "5" },
  ],

  // ── AGENT-03: Follow-Up Sequencer ──────────────────────────────────────────
  follow_up_sequencer: [
    { key: "use_whatsapp",    label: "Send WhatsApp messages (D+3 and later)",     type: "boolean", boolDefault: true },
    { key: "max_per_run",     label: "Max follow-ups to send per run",             type: "number", min: 1, max: 100, placeholder: "30" },
    { key: "pause_statuses",  label: "Pause sequence for leads in these statuses", type: "text",   placeholder: "won,lost,spam", hint: "Comma-separated lead statuses" },
  ],

  // ── AGENT-04: WhatsApp AI Responder ────────────────────────────────────────
  whatsapp_ai: [
    { key: "max_per_run",          label: "Max catch-up replies to send per run",      type: "number", min: 1, max: 50, placeholder: "20" },
    { key: "response_delay_min",   label: "Min delay before auto-reply (minutes)",     type: "number", min: 0, max: 60, placeholder: "0" },
  ],

  // ── AGENT-05: Monthly Client Report ────────────────────────────────────────
  client_report: [
    { key: "report_email",   label: "CC email for all client reports",                type: "email",   placeholder: "you@techgeekstudio.com" },
    { key: "send_to_client", label: "Auto-send reports directly to clients",          type: "boolean", boolDefault: false, hint: "When off, reports are sent only to the CC email" },
    { key: "max_clients",    label: "Max clients to report on per run",               type: "number",  min: 1, max: 100, placeholder: "25" },
  ],

  // ── AGENT-06: Renewal Intelligence ─────────────────────────────────────────
  renewal_intelligence: [
    { key: "alert_days_before",  label: "Days before expiry to start outreach",         type: "number",  min: 7, max: 90,  placeholder: "45" },
    { key: "auto_draft_invoice", label: "Auto-draft renewal invoices",                   type: "boolean", boolDefault: true },
    { key: "use_whatsapp",       label: "Send WhatsApp renewal reminders",               type: "boolean", boolDefault: true },
  ],

  // ── AGENT-07: Newsletter Composer ──────────────────────────────────────────
  newsletter_composer: [
    { key: "newsletter_name",  label: "Newsletter name (appears in subject line)", type: "text",    placeholder: "Growth Dispatch" },
    { key: "blogs_to_feature", label: "Number of blog posts to feature",           type: "number",  min: 1, max: 10,  placeholder: "3" },
    { key: "auto_send",        label: "Auto-send newsletter (otherwise draft)",    type: "boolean", boolDefault: false },
  ],

  // ── AGENT-08: Competitor Intelligence ──────────────────────────────────────
  competitor_intel: [
    { key: "competitors",      label: "Competitor domains to monitor",        type: "text",  placeholder: "competitor1.com,competitor2.com", hint: "Comma-separated — leave blank for defaults" },
    { key: "max_competitors",  label: "Max competitors to analyse per run",   type: "number", min: 1, max: 10, placeholder: "5" },
    { key: "report_email",     label: "Competitor brief recipient email",     type: "email", placeholder: "you@techgeekstudio.com" },
  ],

  // ── AGENT-09: Social Scheduler ─────────────────────────────────────────────
  social_scheduler: [
    { key: "platforms",      label: "Active platforms",                       type: "text",    placeholder: "instagram,linkedin,twitter", hint: "Comma-separated" },
    { key: "posts_per_run",  label: "Max posts to schedule per run",          type: "number",  min: 1, max: 30, placeholder: "10" },
    { key: "auto_generate",  label: "Auto-generate drafts for new blogs",     type: "boolean", boolDefault: true },
  ],

  // ── AGENT-10: Ad Copy Generator ────────────────────────────────────────────
  ad_copy_generator: [
    { key: "landing_page_url",   label: "Landing page URL for ad copy context",  type: "text",   placeholder: "https://techgeekstudio.com" },
    { key: "campaign_objective", label: "Campaign objective",                    type: "text",   placeholder: "leads", hint: "e.g. leads, sales, awareness" },
    { key: "target_industry",    label: "Target industry",                       type: "text",   placeholder: "digital marketing" },
    { key: "google_variants",    label: "Number of Google Ads variants to write", type: "number", min: 1, max: 10, placeholder: "5" },
    { key: "meta_variants",      label: "Number of Meta Ads variants to write",   type: "number", min: 1, max: 10, placeholder: "3" },
    { key: "report_email",       label: "Ad copy report recipient email",         type: "email",  placeholder: "you@techgeekstudio.com" },
  ],

  // ── AGENT-11: Client Health Monitor ────────────────────────────────────────
  client_health: [
    { key: "healthy_threshold", label: "Score threshold for 'healthy' status",   type: "number",  min: 50, max: 100, placeholder: "70", hint: "0–100 score" },
    { key: "atrisk_threshold",  label: "Score threshold for 'at risk' status",   type: "number",  min: 10, max: 70,  placeholder: "40", hint: "Below this = at risk" },
    { key: "alert_email",       label: "Alert email for at-risk clients",         type: "email",   placeholder: "you@techgeekstudio.com" },
    { key: "auto_reengage",     label: "Auto-send re-engagement emails",          type: "boolean", boolDefault: true },
  ],

  // ── AGENT-12: Support Ticket Classifier ────────────────────────────────────
  support_classifier: [
    { key: "alert_critical", label: "Send immediate alert for critical queries", type: "boolean", boolDefault: true },
    { key: "max_per_run",    label: "Max conversations to classify per run",     type: "number",  min: 1, max: 100, placeholder: "30" },
  ],

  // ── AGENT-13: Blog Quality Gate ────────────────────────────────────────────
  blog_quality: [
    { key: "pass_threshold", label: "Minimum quality score to allow publishing", type: "number",  min: 30, max: 100, placeholder: "60", hint: "0–100 composite score across 8 dimensions" },
    { key: "auto_fix",       label: "Auto-fix minor issues (excerpt, meta)",     type: "boolean", boolDefault: true },
    { key: "max_per_run",    label: "Max blogs to audit per run",                type: "number",  min: 1, max: 30, placeholder: "10" },
  ],

  // ── AGENT-14: Image SEO Agent ───────────────────────────────────────────────
  image_seo: [
    { key: "max_per_run", label: "Max images to optimise per run", type: "number", min: 1, max: 50, placeholder: "20" },
  ],

  // ── AGENT-15: Invoice Intelligence ─────────────────────────────────────────
  invoice_intel: [
    { key: "forecast_days",         label: "Cash flow forecast window (days)",          type: "number",  min: 7, max: 90,  placeholder: "30" },
    { key: "auto_draft_recurring",  label: "Auto-draft recurring invoices",              type: "boolean", boolDefault: true },
    { key: "recurring_interval",    label: "Recurring invoice interval (days)",          type: "number",  min: 7, max: 365, placeholder: "30" },
    { key: "report_email",          label: "Financial brief recipient email",            type: "email",   placeholder: "you@techgeekstudio.com" },
  ],

  // ── AGENT-16: Client Onboarding ────────────────────────────────────────────
  onboarding: [
    { key: "use_whatsapp", label: "Send WhatsApp onboarding messages",     type: "boolean", boolDefault: true },
    { key: "max_per_run",  label: "Max onboarding messages to send per run", type: "number",  min: 1, max: 50, placeholder: "20" },
    { key: "nps_email",    label: "NPS reply-to email (Day 14 survey)",      type: "email",   placeholder: "hello@techgeekstudio.com" },
  ],

  // ── AGENT-17: Knowledge Base ────────────────────────────────────────────────
  knowledge_base: [], // auto-compiled from data — no user config needed

  // ── AGENT-18: Anomaly Detector ──────────────────────────────────────────────
  anomaly_detector: [
    { key: "deviation_threshold", label: "% deviation to trigger an anomaly alert",    type: "number", min: 10, max: 100, placeholder: "30" },
    { key: "alert_email",         label: "Anomaly alert recipient email",               type: "email",  placeholder: "you@techgeekstudio.com" },
    { key: "use_whatsapp",        label: "Also send critical alerts via WhatsApp",      type: "boolean", boolDefault: false },
    { key: "whatsapp_number",     label: "WhatsApp number for critical alerts",         type: "tel",    placeholder: "919354223369", hint: "Include country code" },
  ],
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function AgentsPage() {
  const { token } = useAuth() as { token: string | null };
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [agents, setAgents] = useState<Agent[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runningKeys, setRunningKeys] = useState<Set<string>>(new Set());
  const [togglingKeys, setTogglingKeys] = useState<Set<string>>(new Set());
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [logsFilter, setLogsFilter] = useState<string>("all");
  const [agentQuery, setAgentQuery] = useState("");
  const [agentStatusFilter, setAgentStatusFilter] = useState<"all" | "healthy" | "attention" | "disabled">("all");
  const [agentCategoryFilter, setAgentCategoryFilter] = useState("all");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [configDraft, setConfigDraft] = useState<Record<string, string | number | boolean>>({});
  const [configSaving, setConfigSaving] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  // ── API helpers ──────────────────────────────────────────────────────────────

  const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAgents = useCallback(async () => {
    try {
      const res = await fetch(`${B}/api/dashboard/agents`, { headers: authHeaders });
      if (!res.ok) throw new Error("Failed to fetch agents");
      const json = await res.json();
      setAgents(json.data || []);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [B, token]);

  const fetchLogs = useCallback(async (key?: string) => {
    setLogsLoading(true);
    try {
      const endpoint = key
        ? `${B}/api/dashboard/agents/${key}/logs?limit=80`
        : `${B}/api/dashboard/agents/logs/all?limit=80${logsFilter !== "all" ? `&level=${logsFilter}` : ""}`;
      const res = await fetch(endpoint, { headers: authHeaders });
      if (!res.ok) throw new Error("Failed to fetch logs");
      const json = await res.json();
      setLogs(json.data || []);
    } catch {
      // silent — logs are non-critical
    } finally {
      setLogsLoading(false);
    }
  }, [B, token, logsFilter]);

  // ── Lifecycle ────────────────────────────────────────────────────────────────

  useEffect(() => {
    fetchAgents();
    // fetchLogs() deliberately NOT called here: the
    // [selectedKey, logsFilter] effect below also runs on mount and
    // fetches them. Calling it in both meant logs/all?limit=80 fired
    // TWICE on every visit to this page.

    // Poll every 20s so running status reflects reality
    pollRef.current = setInterval(() => {
      fetchAgents();
      fetchLogs(selectedKey ?? undefined);
    }, 20000);

    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []); // eslint-disable-line

  useEffect(() => {
    fetchLogs(selectedKey ?? undefined);
  }, [selectedKey, logsFilter]); // eslint-disable-line

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // ── Actions ──────────────────────────────────────────────────────────────────

  const toggleAgent = async (key: string) => {
    setTogglingKeys((s) => new Set(s).add(key));
    try {
      const res = await fetch(`${B}/api/dashboard/agents/${key}/toggle`, {
        method: "PATCH",
        headers: authHeaders,
      });
      // On a 4xx, json.enabled is undefined and the toggle rendered an undefined state.
      if (!res.ok) { showToast("Couldn't change that agent"); return; }
      const json = await res.json();
      setAgents((prev) => prev.map((a) => a.agent_key === key ? { ...a, enabled: json.enabled } : a));
      showToast(json.message);
    } catch {
      showToast("Toggle failed", "error");
    } finally {
      setTogglingKeys((s) => { const n = new Set(s); n.delete(key); return n; });
    }
  };

  const runAgent = async (key: string) => {
    setRunningKeys((s) => new Set(s).add(key));
    try {
      const res = await fetch(`${B}/api/dashboard/agents/${key}/run`, {
        method: "POST",
        headers: authHeaders,
      });
      const json = await res.json();
      showToast(json.summary || "Agent triggered", json.success ? "success" : "error");
      // Refresh after a moment to pick up the new status
      setTimeout(() => { fetchAgents(); fetchLogs(selectedKey ?? undefined); }, 1500);
    } catch {
      showToast("Run failed", "error");
    } finally {
      setRunningKeys((s) => { const n = new Set(s); n.delete(key); return n; });
    }
  };

  const clearLogs = async (key: string) => {
    if (!confirm(`Clear all logs for ${key}?`)) return;
    try {
      await fetch(`${B}/api/dashboard/agents/${key}/logs`, { method: "DELETE", headers: authHeaders });
      showToast("Logs cleared");
      fetchLogs(selectedKey ?? undefined);
    } catch {
      showToast("Clear failed", "error");
    }
  };

  const saveConfig = async () => {
    if (!selectedKey) return;
    setConfigSaving(true);
    try {
      const res = await fetch(`${B}/api/dashboard/agents/${selectedKey}/config`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ config: configDraft }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Save failed");
      // Update local agent config so the draft stays in sync
      setAgents((prev) =>
        prev.map((a) => a.agent_key === selectedKey ? { ...a, config: json.config ?? configDraft } : a)
      );
      showToast("Config saved ✓");
    } catch (e: unknown) {
      showToast((e as Error).message || "Save failed", "error");
    } finally {
      setConfigSaving(false);
    }
  };

  // Populate config draft when selection changes
  useEffect(() => {
    if (!selectedKey) return;
    const agent = agents.find((a) => a.agent_key === selectedKey);
    if (!agent) return;
    const fields = AGENT_CONFIG_SCHEMA[selectedKey] ?? [];
    const draft: Record<string, string | number | boolean> = {};
    for (const f of fields) {
      const current = (agent.config ?? {})[f.key];
      if (current !== undefined) {
        draft[f.key] = current as string | number | boolean;
      } else if (f.type === "number") {
        draft[f.key] = Number(f.placeholder ?? 0);
      } else if (f.type === "boolean") {
        draft[f.key] = f.boolDefault ?? false;
      } else {
        draft[f.key] = f.placeholder ?? "";
      }
    }
    setConfigDraft(draft);
  }, [selectedKey, agents]); // eslint-disable-line

  // ── Derived ──────────────────────────────────────────────────────────────────

  const filteredAgents = agents.filter((agent) => {
    const query = agentQuery.trim().toLowerCase();
    const matchesQuery = !query || [agent.name, agent.agent_key, agent.description, agent.category, ...(agent.capabilities || [])]
      .some((value) => value.toLowerCase().includes(query));
    const matchesStatus = agentStatusFilter === "all" || agent.health === agentStatusFilter;
    const matchesCategory = agentCategoryFilter === "all" || agent.category === agentCategoryFilter;
    return matchesQuery && matchesStatus && matchesCategory;
  });

  const grouped = filteredAgents.reduce((acc, agent) => {
    const cat = agent.category || "other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(agent);
    return acc;
  }, {} as Record<string, Agent[]>);

  const stats = {
    total: agents.length,
    enabled: agents.filter((a) => a.enabled).length,
    running: agents.filter((a) => a.last_status === "running").length,
    failed: agents.filter((a) => a.last_status === "failed").length,
    attention: agents.filter((a) => a.health === "attention").length,
    successRate: agents.reduce((sum, agent) => sum + (agent.run_count > 0 ? (agent.success_count / agent.run_count) * 100 : 0), 0) / Math.max(1, agents.filter((a) => a.run_count > 0).length),
    eventDriven: agents.filter((a) => a.capability_profile?.event_driven).length,
  };

  // ── Render helpers ────────────────────────────────────────────────────────────

  const AgentCard = ({ agent }: { agent: Agent }) => {
    const isRunning = runningKeys.has(agent.agent_key);
    const isToggling = togglingKeys.has(agent.agent_key);
    const isSelected = selectedKey === agent.agent_key;
    const statusColor = STATUS_COLOR[agent.last_status ?? ""] || "#8888AA";
    const successRate = agent.run_count > 0
      ? Math.round((agent.success_count / agent.run_count) * 100)
      : 0;

    return (
      <div
        className={`agent-card${isSelected ? " selected" : ""}${!agent.enabled ? " disabled" : ""}`}
        onClick={() => setSelectedKey(isSelected ? null : agent.agent_key)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setSelectedKey(isSelected ? null : agent.agent_key);
          }
        }}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        aria-label={`${agent.name}. ${isSelected ? "Close details" : "View details"}`}
      >
        <div className="agent-card__header">
          <div className="agent-card__title-row">
            <span className="agent-category-icon" aria-hidden="true">{CATEGORY_ICON[agent.category] || "🤖"}</span>
            <div>
              <div className="agent-name">{agent.name}</div>
              <div className="agent-schedule">{SCHEDULE_LABELS[agent.schedule] || agent.schedule}</div>
            </div>
          </div>
          <div className="agent-card__controls" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`agent-run-btn${isRunning ? " spinning" : ""}`}
              onClick={() => runAgent(agent.agent_key)}
              disabled={isRunning}
              title={isRunning ? "Agent is running" : "Run now"}
              aria-label={isRunning ? `Agent ${agent.name} is running` : `Run ${agent.name} now`}
            >
              {isRunning ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
              )}
            </button>
            <label className={`toggle-switch${isToggling ? " toggling" : ""}`} title={agent.enabled ? "Disable agent" : "Enable agent"}>
              <input type="checkbox" checked={agent.enabled} onChange={() => toggleAgent(agent.agent_key)} disabled={isToggling} aria-label={`${agent.enabled ? "Disable" : "Enable"} ${agent.name}`} />
              <span className="toggle-track"><span className="toggle-thumb" /></span>
            </label>
          </div>
        </div>

        <div className="agent-card__desc">{agent.description}</div>

        <div className="agent-card__badges" aria-label="Agent safety and capability summary">
          <span className={`agent-badge autonomy-${(agent.autonomy || "A").toLowerCase()}`}>Autonomy {agent.autonomy || "A"}</span>
          <span className="agent-badge">{agent.capabilities?.length || 0} capabilities</span>
          {(agent.fail_streak || 0) > 0 && <span className="agent-badge agent-badge-warning">{agent.fail_streak} failure streak</span>}
        </div>

        <div className="agent-card__stats">
          <div className="agent-stat">
            <span className="agent-stat__val" style={{ color: statusColor }}>
              {agent.last_status ?? "Never run"}
            </span>
            <span className="agent-stat__label">Status</span>
          </div>
          <div className="agent-stat">
            <span className="agent-stat__val">{agent.next_run_in}</span>
            <span className="agent-stat__label">Next run</span>
          </div>
          <div className="agent-stat">
            <span className="agent-stat__val">{agent.run_count}</span>
            <span className="agent-stat__label">Total runs</span>
          </div>
          <div className="agent-stat">
            <span className="agent-stat__val" style={{ color: successRate >= 80 ? "#2563EB" : successRate >= 50 ? "#FF9D00" : "#7C3AED" }}>
              {successRate}%
            </span>
            <span className="agent-stat__label">Success rate</span>
          </div>
        </div>

        {agent.last_summary && (
          <div className="agent-card__summary">
            {agent.last_summary}
          </div>
        )}

        {/* Show config hint if agent has configurable fields */}
        {(AGENT_CONFIG_SCHEMA[agent.agent_key] ?? []).length > 0 && (
          <div className="agent-card__cfg-hint">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            Click to configure
          </div>
        )}
      </div>
    );
  };

  const LogRow = ({ log }: { log: LogEntry }) => (
    <div className="log-row">
      <span className="log-level" style={{ color: LEVEL_COLOR[log.level] || "#8888AA" }}>
        {log.level.toUpperCase()}
      </span>
      <span className="log-body">
        {!selectedKey && <span className="log-key">{log.agent_key} · </span>}
        <span className="log-msg">{log.message}</span>
      </span>
      <span className="log-time">{new Date(log.created_at).toLocaleTimeString()}</span>
    </div>
  );

  // ── Main render ───────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "40vh" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "#7C3AED" }}>⚠️ {error}</p>
        <button className="btn-primary" onClick={fetchAgents} style={{ marginTop: "1rem" }}>Retry</button>
      </div>
    );
  }

  return (
    <div className="agents-page">
      {/* Toast */}
      {toast && (
        <div className="agents-toast" style={{ background: toast.type === "success" ? "rgba(37,99,235,0.15)" : "rgba(124,58,237,0.15)", borderColor: toast.type === "success" ? "rgba(37,99,235,0.4)" : "rgba(124,58,237,0.4)" }}>
          <span style={{ color: toast.type === "success" ? "#2563EB" : "#7C3AED" }}>{toast.msg}</span>
        </div>
      )}

      {/* Page header */}
      <div className="agents-header">
        <div>
          <h1 className="agents-title">
            <span style={{ color: "#2563EB" }}>AI</span> Agents
          </h1>
          <p className="agents-subtitle">{stats.total} registered agents · {stats.enabled} enabled · monitored across sales, marketing, finance, SEO, content, support &amp; operations</p>
        </div>
        <button className="btn-secondary" onClick={() => { fetchAgents(); fetchLogs(selectedKey ?? undefined); }} style={{ gap: "0.5rem", display: "flex", alignItems: "center" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
          Refresh
        </button>
      </div>

      <div className="agents-toolbar" aria-label="Filter agents">
        <label className="agents-search">
          <span className="sr-only">Search agents</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          <input value={agentQuery} onChange={(event) => setAgentQuery(event.target.value)} placeholder="Search agents, departments, or capabilities" />
        </label>
        <label className="agents-filter">
          <span className="sr-only">Filter agent status</span>
          <select value={agentStatusFilter} onChange={(event) => setAgentStatusFilter(event.target.value as typeof agentStatusFilter)}>
            <option value="all">All agents</option>
            <option value="healthy">Healthy / enabled</option>
            <option value="attention">Needs attention</option>
            <option value="disabled">Disabled</option>
          </select>
        </label>
        <label className="agents-filter">
          <span className="sr-only">Filter agent department</span>
          <select value={agentCategoryFilter} onChange={(event) => setAgentCategoryFilter(event.target.value)}>
            <option value="all">All departments</option>
            {[...new Set(agents.map((agent) => agent.category).filter(Boolean))].sort().map((category) => (
              <option key={category} value={category}>{category.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}</option>
            ))}
          </select>
        </label>
        {(agentQuery || agentStatusFilter !== "all" || agentCategoryFilter !== "all") && <span className="agents-filter-count">Showing {filteredAgents.length} of {agents.length}</span>}
        {lastUpdated && <span className="agents-last-updated" aria-live="polite">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>

      {/* Stats row */}
      <div className="agents-stats">
        {[
          { label: "Total Agents", val: stats.total, color: "#0F172A" },
          { label: "Enabled", val: stats.enabled, color: "#2563EB" },
          { label: "Currently Running", val: stats.running, color: "#4338CA" },
          { label: "Needs Attention", val: stats.attention, color: stats.attention > 0 ? "#7C3AED" : "#8888AA" },
          { label: "Fleet Success", val: `${Math.round(stats.successRate)}%`, color: stats.successRate >= 80 ? "#2563EB" : "#FF9D00" },
          { label: "Event Driven", val: stats.eventDriven, color: "#0F766E" },
        ].map(({ label, val, color }) => (
          <div key={label} className="agents-stat-card">
            <div className="agents-stat-val" style={{ color }}>{val}</div>
            <div className="agents-stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="agents-body">
        {/* Left: agent cards grouped by category */}
        <div className="agents-cards-col">
          {Object.entries(grouped).map(([category, categoryAgents]) => (
            <div key={category} className="agents-group">
              <div className="agents-group__label">
                {CATEGORY_ICON[category] || "🤖"}{" "}
                {category.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
              </div>
              <div className="agents-grid">
                {categoryAgents.map((agent) => (
                  <AgentCard key={agent.agent_key} agent={agent} />
                ))}
              </div>
            </div>
          ))}
          {filteredAgents.length === 0 && (
            <div className="agents-empty">
              <strong>No agents match these filters.</strong>
              <span>Try a broader search or reset the status filter.</span>
              <button type="button" className="btn-secondary" onClick={() => { setAgentQuery(""); setAgentStatusFilter("all"); setAgentCategoryFilter("all"); }}>Reset filters</button>
            </div>
          )}
        </div>

        {/* Right: config editor + live logs panel */}
        <div className="agents-logs-panel">
          {/* ── Config editor (shown when agent is selected and has configurable fields) ── */}
          {(() => {
            if (!selectedKey) return null;
            const selectedAgent = agents.find((a) => a.agent_key === selectedKey);
            const fields = AGENT_CONFIG_SCHEMA[selectedKey] ?? [];
            if (!selectedAgent) return null;
            return (
              <>
              <div className="agent-detail-section">
                <div className="cfg-header"><span>Capability profile</span><span className="cfg-agent-name">{selectedAgent.name}</span></div>
                <div className="agent-detail-grid">
                  <span><b>Autonomy</b>{selectedAgent.autonomy || "A"}</span>
                  <span><b>Role</b>{selectedAgent.capability_profile?.role || "Specialist"}</span>
                  <span><b>Trigger</b>{selectedAgent.capability_profile?.event_driven ? "Event + schedule" : "Schedule"}</span>
                  <span><b>Retries</b>{selectedAgent.capability_profile?.retry_limit ?? selectedAgent.retry_limit ?? 0}</span>
                </div>
                <div className="agent-permission-list">
                  {(selectedAgent.capability_profile?.permissions || selectedAgent.capabilities || []).map((permission) => <span key={permission}>{permission}</span>)}
                </div>
              </div>
              {fields.length > 0 && <div className="cfg-section">
                <div className="cfg-header">
                  <span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: "middle", marginRight: "0.35rem" }}>
                      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                    </svg>
                    Configure
                  </span>
                  <span className="cfg-agent-name">{selectedAgent.name}</span>
                </div>
                <div className="cfg-fields">
                  {fields.map((field) => (
                    <div key={field.key} className="cfg-field">
                      <label className="cfg-label">{field.label}</label>
                      {field.type === "boolean" ? (
                        <label className="cfg-bool-row">
                          <span className={`cfg-bool-track${configDraft[field.key] ? " on" : ""}`}>
                            <input
                              type="checkbox"
                              style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
                              checked={Boolean(configDraft[field.key])}
                              onChange={(e) =>
                                setConfigDraft((prev) => ({ ...prev, [field.key]: e.target.checked }))
                              }
                            />
                            <span className="cfg-bool-thumb" />
                          </span>
                          <span className="cfg-bool-label">
                            {configDraft[field.key] ? "Enabled" : "Disabled"}
                          </span>
                        </label>
                      ) : (
                        <input
                          type={field.type}
                          className="cfg-input"
                          value={configDraft[field.key] as string | number ?? ""}
                          placeholder={field.placeholder}
                          min={field.min}
                          max={field.max}
                          onChange={(e) =>
                            setConfigDraft((prev) => ({
                              ...prev,
                              [field.key]: field.type === "number" ? Number(e.target.value) : e.target.value,
                            }))
                          }
                        />
                      )}
                      {field.hint && <span className="cfg-hint">{field.hint}</span>}
                    </div>
                  ))}
                  <button
                    className={`cfg-save-btn${configSaving ? " saving" : ""}`}
                    onClick={saveConfig}
                    disabled={configSaving}
                  >
                    {configSaving ? (
                      <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 0.6s linear infinite" }}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> Saving…</>
                    ) : (
                      <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Save Config</>
                    )}
                  </button>
                </div>
              </div>}
              </>
            );
          })()}

          <div className="logs-panel__header">
            <div className="logs-panel__title">
              {selectedKey ? (
                <><span style={{ color: "#2563EB" }}>●</span> {selectedKey}</>
              ) : (
                <><span style={{ color: "#4338CA" }}>●</span> Live Log Stream</>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <select
                value={logsFilter}
                onChange={(e) => setLogsFilter(e.target.value)}
                className="logs-filter-select"
              >
                <option value="all">All levels</option>
                <option value="error">Errors</option>
                <option value="warning">Warnings</option>
                <option value="success">Success</option>
                <option value="info">Info</option>
              </select>
              {selectedKey && (
                <>
                  <button className="btn-ghost-sm" onClick={() => clearLogs(selectedKey)} title="Clear logs">
                    🗑
                  </button>
                  <button className="btn-ghost-sm" onClick={() => setSelectedKey(null)} title="Show all">✕</button>
                </>
              )}
            </div>
          </div>

          <div className="logs-panel__body">
            {logsLoading ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "#8888AA", fontSize: "0.8rem" }}>Loading…</div>
            ) : logs.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "#8888AA", fontSize: "0.8rem" }}>No logs yet. Run an agent to see output here.</div>
            ) : (
              logs.map((log, i) => <LogRow key={i} log={log} />)
            )}
            <div ref={logsEndRef} />
          </div>
        </div>
      </div>

      <style>{`
        .agents-page { display: flex; flex-direction: column; gap: 1.5rem; }

        /* Header */
        .agents-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .agents-title { font-size: 1.75rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 0.35rem; }
        .agents-subtitle { color: var(--color-text-muted); font-size: 0.85rem; margin: 0; }

        .agents-toolbar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
        .agents-search { display: flex; align-items: center; gap: 0.55rem; flex: 1 1 280px; min-width: 220px; color: var(--color-text-muted); background: rgba(255,255,255,0.58); border: 1px solid rgba(255,255,255,0.86); border-radius: 11px; padding: 0.55rem 0.75rem; box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 8px 20px rgba(67,56,202,0.06); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
        .agents-search input { border: 0; outline: 0; background: transparent; color: var(--color-text-primary); width: 100%; font-size: 0.8rem; }
        .agents-search:focus-within { border-color: rgba(37,99,235,0.55); box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
        .agents-filter select { appearance: auto; border: 1px solid rgba(255,255,255,0.86); border-radius: 11px; background: rgba(255,255,255,0.58); color: var(--color-text-secondary); padding: 0.58rem 0.7rem; font-size: 0.78rem; box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 8px 20px rgba(67,56,202,0.06); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
        .agents-filter-count { color: var(--color-text-muted); font-size: 0.72rem; }
        .agents-last-updated { color: var(--color-text-muted); font-size: 0.68rem; margin-left: auto; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
        .agents-empty { display: flex; flex-direction: column; align-items: center; gap: 0.45rem; padding: 3rem 1rem; border: 1px dashed var(--color-border); border-radius: 14px; color: var(--color-text-muted); text-align: center; }
        .agents-empty strong { color: var(--color-text-primary); }
        .agents-empty .btn-secondary { margin-top: 0.5rem; }

        /* Stats */
        .agents-stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; }
        .agents-stat-card {
          background: linear-gradient(145deg, rgba(255,255,255,0.7), rgba(245,247,255,0.46)); border: 1px solid rgba(255,255,255,0.88);
          border-radius: 14px; padding: 1.1rem 1.25rem; box-shadow: 0 10px 26px rgba(67,56,202,0.07), inset 0 1px 0 rgba(255,255,255,0.8);
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        }
        .agents-stat-val { font-size: 1.8rem; font-weight: 800; line-height: 1; }
        .agents-stat-label { font-size: 0.72rem; color: var(--color-text-muted); margin-top: 0.35rem; text-transform: uppercase; letter-spacing: 0.06em; }

        /* Body */
        .agents-body { display: grid; grid-template-columns: 1fr 380px; gap: 1.5rem; align-items: start; }

        /* Groups */
        .agents-group { margin-bottom: 1.5rem; }
        .agents-group__label {
          font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;
          color: var(--color-text-muted); margin-bottom: 0.75rem; padding-left: 0.25rem;
        }
        .agents-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }

        /* Agent card */
        .agent-card {
          background: linear-gradient(145deg, rgba(255,255,255,0.72), rgba(245,247,255,0.48));
          border: 1px solid rgba(255,255,255,0.9); border-radius: 16px; padding: 1.1rem 1.2rem;
          box-shadow: 0 12px 30px rgba(67,56,202,0.08), inset 0 1px 0 rgba(255,255,255,0.78);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          cursor: pointer; transition: border-color 0.2s, transform 0.15s, box-shadow 0.2s;
          position: relative;
        }
        .agent-card:hover { border-color: rgba(37,99,235,0.45); transform: translateY(-2px); box-shadow: 0 16px 34px rgba(67,56,202,0.14), inset 0 1px 0 rgba(255,255,255,0.92); }
        .agent-card:focus-visible { outline: 3px solid rgba(37,99,235,0.35); outline-offset: 2px; }
        .agent-card.selected { border-color: rgba(37,99,235,0.55); background: linear-gradient(145deg, rgba(219,234,254,0.72), rgba(238,242,255,0.58)); box-shadow: 0 16px 34px rgba(37,99,235,0.14), inset 0 1px 0 rgba(255,255,255,0.9); }
        .agent-card.disabled { opacity: 0.55; }
        .agent-card__header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 0.65rem; gap: 0.5rem; }
        .agent-card__title-row { display: flex; align-items: flex-start; gap: 0.65rem; }
        .agent-category-icon { display: inline-flex; width: 1.65rem; height: 1.65rem; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; font-size: 1.4rem; line-height: 1; }
        .agent-name { font-size: 0.88rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.2; }
        .agent-schedule { font-size: 0.7rem; color: var(--color-text-muted); margin-top: 0.2rem; }
        .agent-card__controls { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
        .agent-card__desc { font-size: 0.78rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 0.9rem; }
        .agent-card__badges { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: -0.3rem 0 0.8rem; }
        .agent-badge { display: inline-flex; align-items: center; border: 1px solid var(--color-border); border-radius: 999px; padding: 0.18rem 0.45rem; color: var(--color-text-muted); font-size: 0.62rem; font-weight: 700; letter-spacing: 0.02em; }
        .agent-badge.autonomy-a { color: #2563EB; border-color: rgba(37,99,235,0.25); background: rgba(37,99,235,0.06); }
        .agent-badge.autonomy-b { color: #FF9D00; border-color: rgba(255,157,0,0.25); background: rgba(255,157,0,0.06); }
        .agent-badge.autonomy-c { color: #7C3AED; border-color: rgba(124,58,237,0.25); background: rgba(124,58,237,0.06); }

        /* Stats row inside card */
        .agent-card__stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; margin-bottom: 0.75rem; }
        .agent-stat { display: flex; flex-direction: column; align-items: center; }
        .agent-stat__val { font-size: 0.82rem; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; }
        .agent-stat__label { font-size: 0.6rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0.15rem; text-align: center; }
        .agent-card__summary {
          font-size: 0.73rem; color: var(--color-text-muted); background: rgba(15, 23, 42, 0.03);
          border-radius: 6px; padding: 0.4rem 0.6rem; line-height: 1.4;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .agent-card__cfg-hint {
          display: flex; align-items: center; gap: 0.3rem; margin-top: 0.5rem;
          font-size: 0.63rem; color: var(--color-text-muted); opacity: 0;
          transition: opacity 0.15s;
        }
        .agent-card:hover .agent-card__cfg-hint,
        .agent-card.selected .agent-card__cfg-hint { opacity: 1; }
        .agent-card.selected .agent-card__cfg-hint { color: var(--color-mint); }

        /* Run button */
        .agent-run-btn {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(67,56,202,0.15); border: 1px solid rgba(67,56,202,0.3);
          cursor: pointer; color: #4338CA; display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; flex-shrink: 0;
        }
        .agent-run-btn:hover:not(:disabled) { background: rgba(37,99,235,0.15); border-color: rgba(37,99,235,0.5); color: #2563EB; }
        .agent-run-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .agent-run-btn.spinning svg { animation: spin 0.6s linear infinite; }

        /* Toggle switch */
        .toggle-switch { position: relative; display: inline-flex; align-items: center; cursor: pointer; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; position: absolute; }
        .toggle-track {
          width: 34px; height: 18px; background: rgba(15, 23, 42, 0.1); border-radius: 9px;
          transition: background 0.2s; position: relative;
          border: 1px solid rgba(15, 23, 42, 0.1);
        }
        .toggle-switch input:checked + .toggle-track { background: rgba(37,99,235,0.3); border-color: rgba(37,99,235,0.5); }
        .toggle-thumb {
          position: absolute; top: 2px; left: 2px;
          width: 12px; height: 12px; border-radius: 50%;
          background: rgba(255,255,255,0.5); transition: transform 0.2s, background 0.2s;
        }
        .toggle-switch input:checked + .toggle-track .toggle-thumb {
          transform: translateX(16px); background: #2563EB;
        }
        .toggle-switch.toggling { opacity: 0.6; pointer-events: none; }

        /* Config editor panel */
        .cfg-section {
          border-bottom: 1px solid var(--color-border);
          background: rgba(37,99,235,0.02);
          flex-shrink: 0;
        }
        .cfg-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.75rem 1rem;
          font-size: 0.75rem; font-weight: 700; color: var(--color-mint);
          border-bottom: 1px solid rgba(37,99,235,0.1);
        }
        .cfg-agent-name {
          font-size: 0.68rem; font-weight: 600; color: var(--color-text-muted);
          background: var(--color-bg); padding: 0.15rem 0.6rem; border-radius: 100px;
          border: 1px solid var(--color-border);
        }
        .agent-detail-section { border-bottom: 1px solid var(--color-border); background: rgba(15,118,110,0.035); }
        .agent-detail-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.55rem; padding: 0.75rem 1rem; }
        .agent-detail-grid span { display: flex; flex-direction: column; gap: 0.15rem; color: var(--color-text-secondary); font-size: 0.72rem; }
        .agent-detail-grid b { color: var(--color-text-muted); font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.06em; }
        .agent-permission-list { display: flex; flex-wrap: wrap; gap: 0.35rem; padding: 0 1rem 0.85rem; }
        .agent-permission-list span { border: 1px solid rgba(15,118,110,0.2); background: rgba(15,118,110,0.06); color: #0F766E; border-radius: 999px; padding: 0.2rem 0.45rem; font-size: 0.62rem; }
        .cfg-fields {
          display: flex; flex-direction: column; gap: 0.625rem; padding: 0.875rem 1rem 1rem;
        }
        .cfg-field { display: flex; flex-direction: column; gap: 0.3rem; }
        .cfg-label {
          font-size: 0.68rem; font-weight: 600; color: var(--color-text-secondary);
          line-height: 1.3;
        }
        .cfg-input {
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 7px; padding: 0.45rem 0.7rem;
          font-size: 0.8rem; color: var(--color-text-primary);
          transition: border-color 0.15s;
          width: 100%; box-sizing: border-box;
        }
        .cfg-input:focus { outline: none; border-color: rgba(37,99,235,0.5); box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
        .cfg-hint {
          font-size: 0.64rem; color: var(--color-text-muted); line-height: 1.4;
        }

        /* Boolean toggle row inside config panel */
        .cfg-bool-row {
          display: flex; align-items: center; gap: 0.65rem; cursor: pointer; user-select: none;
        }
        .cfg-bool-track {
          position: relative; display: inline-flex; align-items: center;
          width: 38px; height: 20px; border-radius: 10px; flex-shrink: 0;
          background: rgba(15, 23, 42, 0.08); border: 1px solid rgba(15, 23, 42, 0.12);
          transition: background 0.2s, border-color 0.2s;
        }
        .cfg-bool-track.on { background: rgba(37,99,235,0.25); border-color: rgba(37,99,235,0.5); }
        .cfg-bool-thumb {
          position: absolute; left: 2px; top: 2px;
          width: 14px; height: 14px; border-radius: 50%;
          background: rgba(255,255,255,0.45); transition: transform 0.2s, background 0.2s;
          pointer-events: none;
        }
        .cfg-bool-track.on .cfg-bool-thumb { transform: translateX(18px); background: #2563EB; }
        .cfg-bool-label { font-size: 0.78rem; color: var(--color-text-secondary); }
        .cfg-save-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          margin-top: 0.25rem; padding: 0.55rem 1rem;
          background: rgba(37,99,235,0.12); border: 1px solid rgba(37,99,235,0.3);
          border-radius: 8px; color: #2563EB; font-size: 0.78rem; font-weight: 700;
          cursor: pointer; transition: all 0.15s; width: 100%;
        }
        .cfg-save-btn:hover:not(:disabled) { background: rgba(37,99,235,0.2); border-color: rgba(37,99,235,0.6); }
        .cfg-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cfg-save-btn.saving { opacity: 0.7; }

        /* Logs panel */
        .agents-logs-panel {
          background: linear-gradient(145deg, rgba(255,255,255,0.68), rgba(245,247,255,0.44)); border: 1px solid rgba(255,255,255,0.88);
          border-radius: 16px; overflow: hidden; position: sticky; top: 80px;
          box-shadow: 0 14px 32px rgba(67,56,202,0.09), inset 0 1px 0 rgba(255,255,255,0.82);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          max-height: calc(100vh - 140px); display: flex; flex-direction: column;
        }
        .logs-panel__header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.875rem 1rem; border-bottom: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .logs-panel__title { font-size: 0.78rem; font-weight: 700; color: var(--color-text-primary); display: flex; align-items: center; gap: 0.4rem; }
        .logs-panel__body { flex: 1; overflow-y: auto; padding: 0.5rem; font-family: 'Consolas', 'Monaco', monospace; }
        .logs-panel__body::-webkit-scrollbar { width: 3px; }
        .logs-panel__body::-webkit-scrollbar-thumb { background: var(--color-border); }

        .log-row {
          display: flex; align-items: baseline; gap: 0.5rem;
          padding: 0.3rem 0.5rem; border-radius: 4px;
          font-size: 0.7rem; line-height: 1.4; transition: background 0.1s;
        }
        .log-row:hover { background: rgba(15, 23, 42, 0.03); }
        .log-level { font-weight: 700; font-size: 0.62rem; letter-spacing: 0.04em; flex-shrink: 0; width: 52px; }
        .log-body { flex: 1; min-width: 0; color: var(--color-text-secondary); word-break: break-word; }
        .log-key { color: #4338CA; font-size: 0.65rem; }
        .log-msg { }
        .log-time { color: var(--color-text-muted); white-space: nowrap; font-size: 0.62rem; flex-shrink: 0; }

        .logs-filter-select {
          font-size: 0.72rem; background: var(--color-bg); border: 1px solid var(--color-border);
          color: var(--color-text-secondary); padding: 0.25rem 0.5rem; border-radius: 6px;
          cursor: pointer;
        }

        .btn-ghost-sm {
          background: transparent; border: none; cursor: pointer; color: var(--color-text-muted);
          font-size: 0.85rem; padding: 0.25rem; border-radius: 4px; transition: color 0.15s;
        }
        .btn-ghost-sm:hover { color: var(--color-text-primary); }

        /* Toast */
        .agents-toast {
          position: fixed; bottom: 1.5rem; right: 1.5rem;
          background: rgba(37,99,235,0.15); border: 1px solid rgba(37,99,235,0.4);
          border-radius: 10px; padding: 0.75rem 1.25rem;
          font-size: 0.82rem; font-weight: 600;
          z-index: 1000; animation: fadeUp 0.2s ease;
          backdrop-filter: blur(8px);
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Responsive */
        @media (max-width: 1200px) {
          .agents-body { grid-template-columns: 1fr; }
          .agents-logs-panel { position: static; max-height: 420px; }
        }
        @media (max-width: 768px) {
          .agents-stats { grid-template-columns: repeat(3, 1fr); }
          .agents-last-updated { width: 100%; margin-left: 0; }
        }
        @media (max-width: 480px) {
          .agents-stats { grid-template-columns: 1fr 1fr; }
          .agents-grid { grid-template-columns: 1fr; }
          .agent-card__stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
