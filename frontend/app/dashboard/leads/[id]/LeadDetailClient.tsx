"use client";
import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { leadIdFromPath } from "@/lib/lead-route";

function subscribeLocation(change: () => void) {
  window.addEventListener("popstate", change);
  return () => window.removeEventListener("popstate", change);
}

// ─── Types ───────────────────────────────────────────────────────────────────

interface TimelineEvent {
  type: string;
  label: string;
  at: string;
}

interface LeadDetail {
  customer_notes?: string | null;
  id: number;
  is_test?: boolean;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  budget_range: string | null;
  message: string | null;
  source_type: string;
  source_page: string | null;
  status: "new" | "contacted" | "qualified" | "meeting_booked" | "proposal_sent" | "negotiation" | "won" | "lost";
  website?: string | null;
  goal?: string | null;
  channel?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  landing_page?: string | null;
  first_landing_page?: string | null;
  referrer?: string | null;
  deal_value?: string | number | null;
  quote_currency?: "USD" | "INR" | null;
  deal_currency?: "USD" | "INR" | null;
  won_at?: string | null;
  notes: string | null;
  score: number;
  priority: "urgent" | "high" | "normal" | "low";
  assigned_to: string | null;
  follow_up_at: string | null;
  created_at: string;
  updated_at: string;
  timeline: TimelineEvent[];
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_FLOW = ["new", "contacted", "qualified", "meeting_booked", "proposal_sent", "negotiation", "won"] as const;

const STATUS_COLOR: Record<string, string> = {
  new: "#2563EB", contacted: "#4338CA", qualified: "#B45309", meeting_booked: "#0E7490",
  proposal_sent: "#7C3AED", negotiation: "#C2410C", won: "#047857", lost: "#6B7280",
};
const STATUS_BG: Record<string, string> = {
  new: "rgba(37,99,235,0.12)", contacted: "rgba(67,56,202,0.12)", qualified: "rgba(180,83,9,0.12)",
  meeting_booked: "rgba(14,116,144,0.12)", proposal_sent: "rgba(124,58,237,0.12)",
  negotiation: "rgba(194,65,12,0.12)", won: "rgba(4,120,87,0.12)", lost: "rgba(107,114,128,0.12)",
};

const PRIORITY_COLOR: Record<string, string> = {
  urgent: "#7C3AED", high: "#FFB800", normal: "#4338CA", low: "#555577",
};
const PRIORITY_BG: Record<string, string> = {
  urgent: "rgba(124,58,237,0.14)", high: "rgba(255,184,0,0.14)",
  normal: "rgba(67,56,202,0.14)", low: "rgba(85,85,119,0.14)",
};

const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Contact Form", chatbot: "Chatbot", audit_form: "Audit Form",
  whatsapp: "WhatsApp", referral: "Referral",
};

const TIMELINE_ICON: Record<string, string> = {
  nurture: "✉️",
  reactivation: "🔄",
  invoice_reminder: "📋",
  invoice_firm: "⚠️",
  invoice_escalation: "🚨",
};
const TIMELINE_COLOR: Record<string, string> = {
  nurture: "#4338CA",
  reactivation: "#2563EB",
  invoice_reminder: "#FFB800",
  invoice_firm: "#7C3AED",
  invoice_escalation: "#7C3AED",
};

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Score Ring Component ─────────────────────────────────────────────────────

function ScoreRing({ score, priority }: { score: number; priority: string }) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const fill = circ * (1 - score / 100);
  const color = PRIORITY_COLOR[priority] ?? "#4338CA";

  return (
    <div className="score-ring-wrap">
      <svg width="104" height="104" viewBox="0 0 104 104">
        <circle cx="52" cy="52" r={r} fill="none" stroke="rgba(15, 23, 42, 0.07)" strokeWidth="8" />
        <circle
          cx="52" cy="52" r={r} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={fill}
          strokeLinecap="round"
          transform="rotate(-90 52 52)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
        <text x="52" y="49" textAnchor="middle" fill={color} fontSize="22" fontWeight="800" fontFamily="var(--font-display)">{score}</text>
        <text x="52" y="62" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="var(--font-mono)">/ 100</text>
      </svg>
      <div className="score-ring-lbl">Lead Score</div>
    </div>
  );
}

// ─── Pipeline Steps Component ─────────────────────────────────────────────────

function PipelineSteps({
  status, onStatusChange, saving,
}: {
  status: LeadDetail["status"];
  onStatusChange: (s: string) => void;
  saving: boolean;
}) {
  const isLost = status === "lost";
  return (
    <div className="pipeline-wrap">
      <div className="pipeline-steps">
        {STATUS_FLOW.map((s, i) => {
          const idx = STATUS_FLOW.indexOf(status as typeof STATUS_FLOW[number]);
          const isActive = s === status;
          const isPast = !isLost && idx >= 0 && i <= idx;
          return (
            <div key={s} className="pip-step-wrap">
              <button
                className={`pip-step${isActive ? " pip-active" : ""}${isPast && !isActive ? " pip-past" : ""}`}
                onClick={() => !saving && onStatusChange(s)}
                disabled={saving}
                style={isActive ? { background: STATUS_BG[s], borderColor: STATUS_COLOR[s], color: STATUS_COLOR[s] } : {}}
              >
                <span className="pip-dot" style={isActive || isPast ? { background: STATUS_COLOR[s] } : {}} />
                {s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())}
              </button>
              {i < STATUS_FLOW.length - 1 && (
                <div className="pip-connector" style={{ background: isPast && i < idx ? STATUS_COLOR[s] : "var(--color-border)" }} />
              )}
            </div>
          );
        })}
      </div>
      <button
        className={`pip-lost-btn${isLost ? " active" : ""}`}
        onClick={() => !saving && onStatusChange("lost")}
        disabled={saving}
      >
        Mark Lost
      </button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LeadDetailClient() {
  const { id: templateId } = useParams<{ id: string }>();
  const pathname = useSyncExternalStore(subscribeLocation, () => window.location.pathname, () => "");
  const id = leadIdFromPath(pathname) ?? (/^[1-9]\d*$/.test(templateId) ? templateId : null);
  const router = useRouter();
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const loading = !pathname || (id !== null && loadedId !== id);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Edit state
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<string>("normal");
  const [followUp, setFollowUp] = useState("");
  const [dealAmount, setDealAmount] = useState("");
  const [dealCurrency, setDealCurrency] = useState("");
  const [savingField, setSavingField] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchLead = useCallback((signal?: AbortSignal) => {
    if (!token || !id) return;
    return fetch(`${BACKEND}/api/dashboard/leads/${id}`, {
      signal,
      headers: { Authorization: `Bearer ${token}` },
    }).then(async res => {
      if (signal?.aborted) return;
      setNotFound(res.status === 404);
      setLoadError(false);
      if (res.status === 404) { setLead(null); return; }
      if (!res.ok) throw new Error("Unable to load lead");
      const json = await res.json();
      if (signal?.aborted) return;
      const l: LeadDetail = json.data ?? json;
      setLead(l);
      setNotes(l.notes ?? "");
      setPriority(l.priority ?? "normal");
      setFollowUp(l.follow_up_at ? l.follow_up_at.split("T")[0] : "");
      setDealAmount(l.deal_value == null ? "" : String(l.deal_value));
      setDealCurrency(l.deal_currency ?? l.quote_currency ?? "");
    }).catch(() => {
      if (!signal?.aborted) setLoadError(true);
    }).finally(() => {
      if (!signal?.aborted) setLoadedId(id);
    });
  }, [token, id, BACKEND]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchLead(controller.signal);
    return () => controller.abort();
  }, [fetchLead]);

  const saveField = async (field: string, value: unknown) => {
    if (!lead) return;
    setSavingField(field);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (!res.ok) throw new Error("Save failed");
      const updated = await res.json();
      setLead(prev => prev ? { ...prev, ...updated, timeline: prev.timeline } : prev);
      showToast("Saved!", true);
    } catch {
      showToast("Failed to save", false);
    } finally {
      setSavingField(null);
    }
  };

  const handleStatusChange = async (s: string) => {
    if (!lead) return;
    setSavingField("status");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: s }),
      });
      // Don't report a status change the server rejected.
      if (!res.ok) {
        showToast("Couldn't update status — please try again", false);
        return;
      }

      const updated: LeadDetail = await res.json();
      setLead(prev => prev ? { ...prev, ...updated, timeline: prev.timeline } : prev);
      showToast(`Status → ${s}`);
    } catch {
      showToast("Couldn't update status — please try again", false);
    } finally {
      setSavingField(null);
    }
  };

  const saveDeal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lead || savingField || (dealCurrency !== "USD" && dealCurrency !== "INR")) return;
    const amount = Number(dealAmount);
    if (!dealAmount.trim() || !Number.isFinite(amount) || amount < 0) return;
    setSavingField("deal");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ deal_value: amount, deal_currency: dealCurrency }),
      });
      if (!res.ok) throw new Error("Deal value not saved");
      const updated: LeadDetail = await res.json();
      setLead(prev => prev ? { ...prev, ...updated, timeline: prev.timeline } : prev);
      showToast("Deal amount and currency saved.");
    } catch {
      showToast("Could not confirm the deal value was saved.", false);
    } finally {
      setSavingField(null);
    }
  };

  const handleDelete = async () => {
    if (!lead || !confirm(`Delete lead from ${lead.name}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      // This used to navigate back to the list regardless, so a failed delete
      // left the operator believing the lead was gone.
      if (!res.ok) {
        showToast("Couldn't delete this lead — please try again", false);
        return;
      }

      router.push("/dashboard/leads");
    } catch {
      showToast("Couldn't delete this lead — please try again", false);
    } finally {
      setDeleting(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading && !(pathname && !id)) return (
    <div className="dash-page ld-loading">
      <div className="ld-skel-header" />
      <div className="ld-skel-body">
        {[120, 200, 160].map((h, i) => <div key={i} className="ld-skel-card" style={{ height: h }} />)}
      </div>
    </div>
  );

  if (loadError && loadedId === id) return <div className="dash-page"><p>Unable to load this lead. Check your connection or sign in again.</p><button onClick={() => {
    setLoadedId(null);
    setLoadError(false);
    void fetchLead();
  }}>Retry</button></div>;

  if (notFound || !lead) return (
    <div className="dash-page ld-not-found">
      <div className="ld-nf-card card">
        <span style={{ fontSize: "2.5rem" }}>🔍</span>
        <h2>Lead not found</h2>
        <p>This lead may have been deleted or doesn&apos;t exist.</p>
        <Link href="/dashboard/leads" className="btn btn-primary" style={{ marginTop: "0.75rem" }}>← Back to Leads</Link>
      </div>
    </div>
  );

  const cleanNotes = lead.notes
    ? lead.notes.replace(/\[(auto-nurtured|auto-reactivated|reminder_sent|firm_sent|escalated)[^\]]*\]/g, "").trim()
    : "";

  return (
    <div className="dash-page ld-root">
      {/* Toast */}
      {toast && (
        <div className={`ld-toast${toast.ok ? "" : " ld-toast-err"}`}>{toast.msg}</div>
      )}

      {/* Back + Header */}
      <div className="ld-topbar">
        <Link href="/dashboard/leads" className="ld-back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          Back to Leads
        </Link>
      </div>

      <div className="ld-hero">
        <div className="ld-hero-left">
          <div className="ld-avatar">{getInitials(lead.name)}</div>
          <div className="ld-hero-info">
            <h1 className="ld-name">{lead.name}</h1>
            <div className="ld-hero-meta">
              {lead.company && <span className="ld-hero-company">{lead.company}</span>}
              <span
                className="ld-priority-badge"
                style={{ color: PRIORITY_COLOR[lead.priority], background: PRIORITY_BG[lead.priority] }}
              >
                {lead.priority.toUpperCase()}
              </span>
              <span className="ld-status-pill" style={{ color: STATUS_COLOR[lead.status], background: STATUS_BG[lead.status] }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLOR[lead.status], display: "inline-block", flexShrink: 0 }} />
                {lead.status}
              </span>
            </div>
            <div className="ld-hero-sub">
              <span>Lead #{lead.id}</span>
              <span className="ld-dot">·</span>
              <span>{SOURCE_LABELS[lead.source_type] ?? lead.source_type}</span>
              <span className="ld-dot">·</span>
              <span>Added {timeAgo(lead.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="ld-hero-actions">
          <a href={`mailto:${lead.email}`} className="ld-act-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Email
          </a>
          {lead.phone && (
            <>
              <a href={`tel:${lead.phone}`} className="ld-act-btn">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                Call
              </a>
              <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="ld-act-btn ld-act-wa">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                WhatsApp
              </a>
            </>
          )}
        </div>
      </div>

      {/* Main grid */}
      <div className="ld-grid">

        {/* ── Left column ─────────────────────────────── */}
        <div className="ld-col-main">

          {/* Contact Info */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Contact Information</h3>
            <div className="ld-info-grid">
              {[
                { label: "Email", value: lead.email, href: `mailto:${lead.email}` },
                { label: "Phone", value: lead.phone ?? "—" },
                { label: "Company", value: lead.company ?? "—" },
                { label: "Service Interest", value: lead.service_interest ?? "General" },
                { label: "Budget Range", value: lead.budget_range ?? "Not specified" },
                { label: "Lead Source", value: SOURCE_LABELS[lead.source_type] ?? lead.source_type },
                { label: "Website", value: lead.website ?? "—" },
                { label: "Goal", value: lead.goal ?? "—" },
                { label: "Channel", value: (lead.channel ?? "unknown").replace(/_/g, " ") },
                { label: "Campaign", value: [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(" / ") || "—" },
                { label: "Ad variant", value: lead.utm_content || "—" },
                { label: "First Landing Page", value: lead.first_landing_page ?? "—" },
                { label: "Campaign Landing Page", value: lead.landing_page ?? "—" },
                { label: "Referrer", value: lead.referrer ?? "—" },
                { label: "Requested Quote Currency", value: lead.quote_currency ?? "—" },
                { label: "Deal Value", value: lead.deal_value != null ? `${Number(lead.deal_value).toLocaleString("en-IN")} ${lead.deal_currency ?? "(currency unconfirmed)"}` : "—" },
                { label: "Source Page", value: lead.source_page ?? "—" },
                { label: "Created", value: fmtDate(lead.created_at) },
              ].map(({ label, value, href }) => (
                <div key={label} className="ld-info-row">
                  <span className="ld-info-lbl">{label}</span>
                  {href
                    ? <a href={href} className="ld-info-val ld-info-link">{value}</a>
                    : <span className="ld-info-val">{value}</span>}
                </div>
              ))}
            </div>
          </div>

          <form className="ld-card card" onSubmit={saveDeal}>
            <h3 className="ld-card-title">Record a deal amount</h3>
            <label htmlFor="ld-deal-amount">Amount</label>{" "}
            <input id="ld-deal-amount" type="number" min="0" step="0.01" max="9999999999.99" required value={dealAmount} onChange={e => setDealAmount(e.target.value)} />{" "}
            <label htmlFor="ld-deal-currency">Currency</label>{" "}
            <select id="ld-deal-currency" required value={dealCurrency} onChange={e => setDealCurrency(e.target.value)}>
              <option value="">Choose currency</option>
              <option value="USD">USD</option>
              <option value="INR">INR</option>
            </select>{" "}
            <button type="submit" className="btn btn-outline" disabled={!!savingField}>Save amount</button>
          </form>

          {/* Pipeline Status */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Pipeline Status</h3>
            <PipelineSteps
              status={lead.status}
              onStatusChange={handleStatusChange}
              saving={savingField === "status"}
            />
          </div>

          {/* Message */}
          {lead.customer_notes && (
            <div className="ld-card">
              <h3>Customer notes</h3>
              <p className="ld-message" style={{ whiteSpace: "pre-wrap" }}>{lead.customer_notes}</p>
            </div>
          )}
          {lead.message && (
            <div className="ld-card card">
              <h3 className="ld-card-title">Lead Message</h3>
              <p className="ld-message">{lead.message}</p>
            </div>
          )}

          {/* Agent Activity Timeline */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Agent Activity</h3>
            {lead.timeline.length === 0 ? (
              <div className="ld-timeline-empty">
                <span style={{ opacity: 0.35, fontSize: "1.5rem" }}>🤖</span>
                <p>No automated agent actions recorded yet.</p>
                <p style={{ fontSize: "0.73rem", opacity: 0.5 }}>Agent touchpoints appear here once the nurture, reactivation, or invoice agents act on this lead.</p>
              </div>
            ) : (
              <div className="ld-timeline">
                {lead.timeline.map((evt, i) => (
                  <div key={i} className="ld-tl-row">
                    <div className="ld-tl-line">
                      <div className="ld-tl-dot" style={{ background: TIMELINE_COLOR[evt.type] ?? "#4338CA" }} />
                      {i < lead.timeline.length - 1 && <div className="ld-tl-vert" />}
                    </div>
                    <div className="ld-tl-content">
                      <span className="ld-tl-icon">{TIMELINE_ICON[evt.type] ?? "🤖"}</span>
                      <div>
                        <div className="ld-tl-label">{evt.label}</div>
                        <div className="ld-tl-at">{fmtDate(evt.at)}</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="ld-tl-row ld-tl-origin">
                  <div className="ld-tl-line">
                    <div className="ld-tl-dot" style={{ background: "#2563EB" }} />
                  </div>
                  <div className="ld-tl-content">
                    <span className="ld-tl-icon">🟢</span>
                    <div>
                      <div className="ld-tl-label">Lead Created</div>
                      <div className="ld-tl-at">{fmtDate(lead.created_at)}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* ── Right column ────────────────────────────── */}
        <div className="ld-col-side">

          {/* Score Card */}
          <div className="ld-card card ld-score-card">
            <h3 className="ld-card-title">Lead Score</h3>
            <ScoreRing score={lead.score ?? 0} priority={lead.priority ?? "normal"} />
            <div className="ld-score-tier" style={{ color: PRIORITY_COLOR[lead.priority], background: PRIORITY_BG[lead.priority] }}>
              {lead.priority.toUpperCase()} PRIORITY
            </div>
            <div className="ld-score-hints">
              {[
                { label: "Budget", done: !!lead.budget_range, pts: "Varies" },
                { label: "Phone", done: !!lead.phone, pts: "+15" },
                { label: "Company", done: !!lead.company, pts: "+10" },
                { label: "High-value service", done: ["ai agent","ai automation","app development","crm","shopify"].some(s => (lead.service_interest ?? "").toLowerCase().includes(s)), pts: "+15" },
              ].map(h => (
                <div key={h.label} className="ld-score-hint-row">
                  <span className="ld-hint-dot" style={{ background: h.done ? "#2563EB" : "rgba(15, 23, 42, 0.15)" }} />
                  <span className="ld-hint-label" style={{ opacity: h.done ? 1 : 0.45 }}>{h.label}</span>
                  <span className="ld-hint-pts" style={{ color: h.done ? "#2563EB" : "rgba(15, 23, 42, 0.2)" }}>{h.pts}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Override */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Priority Override</h3>
            <div className="ld-priority-opts">
              {(["urgent", "high", "normal", "low"] as const).map(p => (
                <button
                  key={p}
                  className={`ld-prio-btn${priority === p ? " active" : ""}`}
                  style={priority === p ? { borderColor: PRIORITY_COLOR[p], color: PRIORITY_COLOR[p], background: PRIORITY_BG[p] } : {}}
                  onClick={() => setPriority(p)}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "0.75rem", fontSize: "0.8rem", padding: "0.5rem" }}
              onClick={() => saveField("priority", priority)}
              disabled={savingField === "priority"}
            >
              {savingField === "priority" ? "Saving…" : "Save Priority"}
            </button>
          </div>

          {/* Follow-up Date */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Follow-up Date</h3>
            <input
              type="date"
              className="ld-date-input"
              value={followUp}
              onChange={e => setFollowUp(e.target.value)}
            />
            <button
              className="btn btn-outline"
              style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem", padding: "0.45rem" }}
              onClick={() => saveField("follow_up_at", followUp || null)}
              disabled={savingField === "follow_up_at"}
            >
              {savingField === "follow_up_at" ? "Saving…" : "Set Follow-up"}
            </button>
            {lead.follow_up_at && (
              <p className="ld-followup-set">
                📅 Scheduled: <strong>{fmtDate(lead.follow_up_at)}</strong>
              </p>
            )}
          </div>

          {/* Internal Notes */}
          <div className="ld-card card">
            <h3 className="ld-card-title">Internal Notes</h3>
            <textarea
              className="ld-notes-area"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Meeting notes, next steps, context…"
              rows={5}
            />
            {cleanNotes !== notes.trim() && (
              <p className="ld-notes-hint">Agent activity tags are stored separately — only your notes are shown here.</p>
            )}
            <button
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem", padding: "0.5rem" }}
              onClick={() => saveField("notes", notes)}
              disabled={savingField === "notes"}
            >
              {savingField === "notes" ? "Saving…" : "Save Notes"}
            </button>
          </div>

          {/* Danger Zone */}
          <div className="ld-card ld-danger card">
            <h3 className="ld-card-title" style={{ color: "#7C3AED" }}>Danger Zone</h3>
            <p className="ld-danger-text">Permanently delete this lead and all associated data. This action cannot be undone.</p>
            <button className="ld-delete-btn" onClick={handleDelete} disabled={deleting}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
              {deleting ? "Deleting…" : "Delete Lead"}
            </button>
          </div>

        </div>
      </div>

      {/* ── Styles ─────────────────────────────────────────────────────────── */}
      <style>{`
        .ld-root{position:relative;padding-bottom:3rem}
        .ld-toast{position:fixed;bottom:2rem;right:2rem;background:#2563EB;color:#000;font-weight:700;font-size:0.8rem;padding:0.6rem 1.2rem;border-radius:var(--radius-md);z-index:999;animation:fadeUp 0.2s ease}
        .ld-toast-err{background:#7C3AED;color:#fff}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

        /* Loading skeletons */
        .ld-loading{padding-top:1.5rem}
        .ld-skel-header{height:80px;background:var(--color-bg-card);border-radius:var(--radius-lg);margin-bottom:1.5rem;animation:shimmer 1.5s infinite}
        .ld-skel-body{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem}
        .ld-skel-card{background:var(--color-bg-card);border-radius:var(--radius-lg);animation:shimmer 1.5s infinite}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}

        /* Not found */
        .ld-not-found{display:flex;justify-content:center;align-items:center;min-height:60vh}
        .ld-nf-card{padding:3rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.5rem;max-width:380px}
        .ld-nf-card h2{font-size:1.25rem;font-weight:700;margin:0.5rem 0 0}
        .ld-nf-card p{color:var(--color-text-secondary);font-size:0.85rem;margin:0}

        /* Topbar */
        .ld-topbar{margin-bottom:1.25rem}
        .ld-back{display:inline-flex;align-items:center;gap:0.4rem;color:var(--color-text-muted);font-size:0.8rem;font-weight:600;text-decoration:none;transition:color 0.15s;padding:0.25rem 0}
        .ld-back:hover{color:var(--color-text-primary)}

        /* Hero */
        .ld-hero{display:flex;justify-content:space-between;align-items:flex-start;gap:1.5rem;margin-bottom:2rem;flex-wrap:wrap}
        .ld-hero-left{display:flex;align-items:flex-start;gap:1.25rem}
        .ld-avatar{width:62px;height:62px;border-radius:50%;background:linear-gradient(135deg,#4338CA,#7C3AED);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.2rem;color:#fff;flex-shrink:0;font-family:var(--font-display)}
        .ld-hero-info{display:flex;flex-direction:column;gap:0.4rem}
        .ld-name{font-size:1.6rem;font-weight:800;font-family:var(--font-display);margin:0;line-height:1.1}
        .ld-hero-meta{display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap}
        .ld-hero-company{font-size:0.82rem;color:var(--color-text-muted)}
        .ld-priority-badge{font-size:0.65rem;font-weight:800;padding:0.2rem 0.6rem;border-radius:100px;letter-spacing:0.08em}
        .ld-status-pill{display:inline-flex;align-items:center;gap:0.3rem;font-size:0.7rem;font-weight:700;padding:0.2rem 0.55rem;border-radius:100px;text-transform:capitalize}
        .ld-hero-sub{display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--color-text-muted);flex-wrap:wrap}
        .ld-dot{opacity:0.35}
        .ld-hero-actions{display:flex;gap:0.5rem;flex-wrap:wrap;align-self:flex-start}
        .ld-act-btn{display:inline-flex;align-items:center;gap:0.4rem;padding:0.45rem 0.9rem;border-radius:var(--radius-md);border:1px solid var(--color-border);background:var(--color-bg-card);color:var(--color-text-secondary);font-size:0.78rem;font-weight:600;text-decoration:none;cursor:pointer;transition:all 0.18s}
        .ld-act-btn:hover{border-color:var(--color-mint);color:var(--color-mint)}
        .ld-act-wa:hover{border-color:#25D366;color:#25D366}

        /* Main grid */
        .ld-grid{display:grid;grid-template-columns:1fr 320px;gap:1.5rem;align-items:start}
        .ld-col-main{display:flex;flex-direction:column;gap:1.5rem}
        .ld-col-side{display:flex;flex-direction:column;gap:1.25rem;position:sticky;top:80px}

        /* Cards */
        .ld-card{padding:1.5rem}
        .ld-card-title{font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted);margin:0 0 1.1rem}

        /* Info grid */
        .ld-info-grid{display:flex;flex-direction:column}
        .ld-info-row{display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--color-border)}
        .ld-info-row:last-child{border-bottom:none}
        .ld-info-lbl{font-size:0.73rem;color:var(--color-text-muted);flex-shrink:0;width:140px}
        .ld-info-val{font-size:0.8rem;color:var(--color-text-primary);font-weight:500;text-align:right;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .ld-info-link{color:var(--color-mint);text-decoration:none}
        .ld-info-link:hover{text-decoration:underline}

        /* Pipeline */
        .pipeline-wrap{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap}
        .pipeline-steps{display:flex;align-items:center;gap:0;flex:1;min-width:0}
        .pip-step-wrap{display:flex;align-items:center;flex:1}
        .pip-step{display:flex;align-items:center;gap:0.4rem;padding:0.5rem 0.6rem;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;color:var(--color-text-muted);cursor:pointer;font-size:0.75rem;font-weight:600;text-transform:capitalize;transition:all 0.2s;white-space:nowrap;flex:1;justify-content:center}
        .pip-step:hover{border-color:var(--color-border-glow)}
        .pip-step.pip-past{opacity:0.7}
        .pip-dot{width:6px;height:6px;border-radius:50%;background:var(--color-border);flex-shrink:0;transition:background 0.2s}
        .pip-connector{height:2px;flex:1;min-width:8px;margin:0 2px;transition:background 0.3s}
        .pip-lost-btn{padding:0.45rem 0.9rem;border-radius:var(--radius-sm);border:1px solid rgba(124,58,237,0.25);background:transparent;color:#7C3AED;cursor:pointer;font-size:0.75rem;font-weight:700;transition:all 0.2s;white-space:nowrap}
        .pip-lost-btn:hover,.pip-lost-btn.active{background:rgba(124,58,237,0.1);border-color:#7C3AED}

        /* Message */
        .ld-message{font-size:0.85rem;color:var(--color-text-secondary);line-height:1.7;background:var(--color-bg);padding:1rem;border-radius:var(--radius-md);border:1px solid var(--color-border);margin:0}

        /* Timeline */
        .ld-timeline{display:flex;flex-direction:column}
        .ld-tl-row{display:flex;align-items:flex-start;gap:0}
        .ld-tl-line{display:flex;flex-direction:column;align-items:center;width:28px;flex-shrink:0;padding-top:3px}
        .ld-tl-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
        .ld-tl-vert{width:2px;background:var(--color-border);flex:1;min-height:24px;margin:4px 0}
        .ld-tl-content{display:flex;align-items:flex-start;gap:0.6rem;padding:0 0 1.25rem;flex:1}
        .ld-tl-icon{font-size:1rem;flex-shrink:0;margin-top:-1px}
        .ld-tl-label{font-size:0.82rem;font-weight:600;color:var(--color-text-primary);line-height:1.3}
        .ld-tl-at{font-size:0.72rem;color:var(--color-text-muted);margin-top:0.15rem}
        .ld-tl-origin .ld-tl-content{padding-bottom:0}
        .ld-timeline-empty{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:2rem 1rem;text-align:center;color:var(--color-text-muted)}
        .ld-timeline-empty p{margin:0;font-size:0.82rem}

        /* Score card */
        .ld-score-card{display:flex;flex-direction:column;align-items:center;gap:0.75rem}
        .score-ring-wrap{display:flex;flex-direction:column;align-items:center;gap:0.3rem}
        .score-ring-lbl{font-size:0.65rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted)}
        .ld-score-tier{font-size:0.65rem;font-weight:800;padding:0.25rem 0.75rem;border-radius:100px;letter-spacing:0.1em}
        .ld-score-hints{width:100%;display:flex;flex-direction:column;gap:0.35rem;margin-top:0.25rem}
        .ld-score-hint-row{display:flex;align-items:center;gap:0.5rem}
        .ld-hint-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
        .ld-hint-label{font-size:0.75rem;flex:1;color:var(--color-text-secondary)}
        .ld-hint-pts{font-size:0.72rem;font-weight:700;font-family:var(--font-mono)}

        /* Priority opts */
        .ld-priority-opts{display:grid;grid-template-columns:1fr 1fr;gap:0.4rem}
        .ld-prio-btn{padding:0.4rem;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;color:var(--color-text-muted);cursor:pointer;font-size:0.68rem;font-weight:800;letter-spacing:0.06em;transition:all 0.2s;text-align:center}
        .ld-prio-btn:hover{border-color:var(--color-border-glow)}

        /* Date input */
        .ld-date-input{width:100%;padding:0.5rem 0.75rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;outline:none;box-sizing:border-box;transition:border-color 0.2s;font-family:inherit}
        .ld-date-input:focus{border-color:var(--color-mint)}
        .ld-followup-set{font-size:0.73rem;color:var(--color-text-muted);margin:0.4rem 0 0;text-align:center}
        .ld-followup-set strong{color:var(--color-text-primary)}

        /* Notes */
        .ld-notes-area{width:100%;padding:0.65rem 0.75rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;resize:vertical;outline:none;font-family:inherit;line-height:1.6;box-sizing:border-box;transition:border-color 0.2s}
        .ld-notes-area:focus{border-color:var(--color-mint)}
        .ld-notes-hint{font-size:0.68rem;color:var(--color-text-muted);margin:0.25rem 0 0}

        /* Danger */
        .ld-danger-text{font-size:0.78rem;color:var(--color-text-muted);line-height:1.5;margin:0 0 0.75rem}
        .ld-delete-btn{width:100%;padding:0.6rem;border-radius:var(--radius-md);border:1px solid rgba(124,58,237,0.3);background:transparent;color:#7C3AED;cursor:pointer;font-size:0.8rem;font-weight:600;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:0.4rem}
        .ld-delete-btn:hover{background:rgba(124,58,237,0.1);border-color:#7C3AED}
        .ld-delete-btn:disabled{opacity:0.4;cursor:not-allowed}

        @media(max-width:1100px){.ld-grid{grid-template-columns:1fr 280px}}
        @media(max-width:900px){.ld-grid{grid-template-columns:1fr}.ld-col-side{position:static}.pipeline-wrap{flex-direction:column;align-items:flex-start}}
        @media(max-width:600px){.ld-hero{flex-direction:column}.ld-name{font-size:1.3rem}.ld-info-lbl{width:110px}}
      `}</style>
    </div>
  );
}
