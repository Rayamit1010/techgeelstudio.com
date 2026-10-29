"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import DOMPurify from "isomorphic-dompurify";
import { useAuth } from "@/contexts/AuthContext";

/* ── Types ── */
interface Keyword {
  id: number; keyword: string; target_url: string | null;
  current_position: number | null; previous_position: number | null;
  search_volume: number | null; difficulty: number | null;
  status: string; updated_at: string;
}
interface SiteAnalysis {
  business_name: string; business_model: string; url: string;
  primary_services: string[]; secondary_services: string[]; industry_services: string[];
  target_customers: string[]; industries_served: string[];
  key_pages: { url: string; type: string; importance: string }[];
  seo_opportunities: string[]; summary: string;
}
interface MarketKwCategory {
  keyword: string; volume: number; difficulty: number; intent: string;
  traffic_potential: number; conversion_intent: string;
}
interface MarketKeywords {
  service: string; total_keywords: number;
  categories: { global: MarketKwCategory[]; local_india: MarketKwCategory[]; city_specific: MarketKwCategory[]; long_tail: MarketKwCategory[]; questions: MarketKwCategory[]; commercial: MarketKwCategory[] };
  top_opportunities: string[];
}
interface ClusterContent { title: string; keyword: string; type: string; intent: string; }
interface Cluster {
  cluster_name: string; cluster_topic: string; authority_potential: number; estimated_traffic: number;
  pillar_page: { title: string; target_keyword: string; type: string; word_count: number };
  supporting_content: ClusterContent[];
}
interface KeywordClusters { total_clusters: number; clusters: Cluster[]; implementation_order: string[]; }
interface SeoStrategy {
  id: number; title: string; summary: string;
  status: string; keywords: string[]; created_at: string;
}
interface ResearchKw {
  keyword: string; volume: number; difficulty: number;
  intent: "informational" | "commercial" | "transactional" | "navigational";
  angle: string;
}
interface ContentPlanItem {
  week: number; title: string; keyword: string;
  type: string; priority: string; difficulty: number; reason: string;
}
interface ContentPlan {
  blogs_per_month: number; reasoning: string;
  monthly_goals: string[]; calendar: ContentPlanItem[];
}
interface OnPagePage {
  id: number; title: string; slug: string; url: string;
  target_keyword: string | null; word_count: number; score: number;
  issues: { severity: string; type: string; message: string; fix: string }[];
  issue_count: number;
}
interface AutoPublishResult {
  blog: { id: number; title: string; slug: string; status: string };
  word_count: number; reading_time: number; ai_tone_score: number;
  published: boolean; message: string;
}

/* ── Helpers ── */
const diffColor = (d: number | null) => !d ? "var(--color-text-muted)" : d <= 30 ? "#2563EB" : d <= 60 ? "#FFB800" : "#7C3AED";
const posColor  = (p: number | null) => !p ? "var(--color-text-muted)" : p <= 3 ? "#2563EB" : p <= 10 ? "#FFB800" : "var(--color-text-secondary)";
const safeDate  = (d: string | null | undefined) => { if (!d) return "—"; const dt = new Date(d); return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString("en-IN", { dateStyle: "medium" }); };

const INTENT_COLORS: Record<string, string> = {
  informational: "#4338CA", commercial: "#2563EB",
  transactional: "#7C3AED", navigational: "#FFB800",
};
const PRIORITY_COLORS: Record<string, string> = { high: "#7C3AED", medium: "#FFB800", low: "#4338CA" };

/* ── Markdown renderer ── */
function renderMarkdown(md: string): string {
  const html = md
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^---$/gm, "<hr/>")
    .replace(/^\| (.+)$/gm, (_, row) => {
      const cells = row.split("|").map((c: string) => c.trim()).filter(Boolean);
      return "<tr>" + cells.map((c: string) => /^[-:]+$/.test(c) ? "" : `<td>${c}</td>`).join("") + "</tr>";
    })
    .replace(/(<tr>.*<\/tr>\n?)+/g, (t) => `<table>${t}</table>`)
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, (s) => `<ul>${s}</ul>`)
    .replace(/\n{2,}/g, "</p><p>")
    .replace(/^(?!<[h|u|l|t|p|h])(.*\S.*)$/gm, "<p>$1</p>")
    .replace(/<p><\/p>/g, "");
  return DOMPurify.sanitize(html);
}

interface AutopilotConfig {
  enabled: boolean; blogs_per_day: number; auto_publish: boolean;
  content_tone: string; seed_keyword: string | null;
  last_daily_run: string | null; last_weekly_run: string | null;
  next_run_at: string | null; blogs_auto_published: number; keywords_tracked: number;
  last_run_result: Record<string, unknown> | null;
}
interface AutopilotRunStep {
  action: string;
  label: string;
  status: "pending" | "success" | "skipped" | "failed";
  details: string;
}
interface AutopilotLog {
  id: number; phase: string; action: string;
  status: "success" | "skipped" | "failed";
  details: string | null; meta: Record<string, unknown> | null;
  created_at: string;
}

const AUTOPILOT_STEP_TEMPLATES = {
  daily: [
    { action: "keyword_check", label: "Keyword readiness" },
    { action: "keyword_selection", label: "Keyword selection" },
    { action: "content_generation", label: "Content generation" },
    { action: "on_page_check", label: "On-page QA" },
    { action: "alert_check", label: "Ranking alert check" },
  ],
  weekly: [
    { action: "keyword_research", label: "Market keyword research" },
    { action: "technical_audit", label: "Technical audit summary" },
    { action: "offpage_strategy", label: "Off-page strategy" },
    { action: "growth_roadmap", label: "Growth roadmap" },
  ],
} as const;

function normalizeAutopilotSteps(
  phase: "daily" | "weekly",
  rawSteps: unknown,
): AutopilotRunStep[] {
  const templates = AUTOPILOT_STEP_TEMPLATES[phase];

  if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
    return templates.map((step) => ({ ...step, status: "pending" as const, details: "" }));
  }

  const incoming = new Map(
    rawSteps
      .filter((step): step is { action?: string; label?: string; status?: string; details?: string } =>
        Boolean(step && typeof step === "object"),
      )
      .map((step) => [step.action ?? "", step]),
  );

  return templates.map((template) => {
    const match = incoming.get(template.action);
    const status = match?.status;

    return {
      action: template.action,
      label: typeof match?.label === "string" && match.label ? match.label : template.label,
      status:
        status === "success" || status === "skipped" || status === "failed"
          ? status
          : "pending",
      details: typeof match?.details === "string" ? match.details : "",
    };
  });
}

type Tab = "keywords" | "research" | "content-plan" | "auto-publish" | "strategy" | "on-page" | "audit" | "site-analysis" | "market" | "clusters" | "competitors" | "local-seo" | "offpage" | "roadmap" | "autopilot" | "auto-fix";

/* ── Auto-Fix Types ── */
interface SeoHealth {
  score: number;
  total_blogs: number;
  issues: { missing_title: number; missing_description: number; missing_keyword: number; missing_schema: number; thin_content: number };
  alerts: { open: number; critical: number };
  fixes: { applied_30d: number; pending: number };
  completion_rates: { seo_title: number; meta_desc: number; target_keyword: number; schema_markup: number };
}
interface SeoFixItem {
  id: number;
  resource_type: string;
  resource_id: number | null;
  resource_url: string | null;
  fix_type: string;
  old_value: string | null;
  new_value: string | null;
  status: "applied" | "pending" | "dismissed";
  applied_at: string | null;
  applied_by: string | null;
  created_at: string;
}
interface TechIssue {
  id: number;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  page_url: string | null;
  message: string;
  data: Record<string, unknown> | null;
  resolved: boolean;
  created_at: string;
}
interface SiteAudit {
  core_web_vitals: { lcp: string | null; fid: string | null; inp: string | null; cls: string | null; score: number };
  mobile_score: number | null;
  technical_score: number;
  pagespeed_score: number | null;
  issues: { type: string; message: string; fix: string; action?: "pagespeed" | "technical" | "on_page" | "content_plan"; priority?: "high" | "medium" | "low"; impact?: string }[];
  published_pages: number;
  open_alerts: number;
  last_checked: string;
}

function inferAuditAction(issue: SiteAudit["issues"][number]): NonNullable<SiteAudit["issues"][number]["action"]> {
  if (issue.action) return issue.action;
  const text = `${issue.message} ${issue.fix}`.toLowerCase();
  if (text.includes("thin content") || text.includes("expand thin")) return "content_plan";
  if (text.includes("title") || text.includes("description") || text.includes("schema") || text.includes("meta")) return "on_page";
  return "technical";
}

function inferAuditPriority(issue: SiteAudit["issues"][number]): "high" | "medium" | "low" {
  if (issue.priority) return issue.priority;
  return issue.type === "critical" || issue.type === "warning" ? "high" : "medium";
}

/* ══════════════════════════════════════════════
   PAGE COMPONENT
══════════════════════════════════════════════ */
export default function SeoAutopilotPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  /* ── State ── */
  const [keywords,   setKeywords]   = useState<Keyword[]>([]);
  const [strategy,   setStrategy]   = useState<SeoStrategy | null>(null);
  const [onPages,    setOnPages]    = useState<OnPagePage[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [activeTab,  setActiveTab]  = useState<Tab>("keywords");
  const [globalErr]  = useState("");

  /* keywords tab */
  const [newKw, setNewKw] = useState(""); const [newUrl, setNewUrl] = useState("");
  const [newVol, setNewVol] = useState(""); const [newDiff, setNewDiff] = useState("");
  const [addingKw, setAddingKw] = useState(false);
  const [kwFilter, setKwFilter] = useState<"all"|"tracking"|"paused">("all");
  const [kwSort, setKwSort] = useState<"added"|"position"|"difficulty">("added");

  /* research tab */
  const [seedKw, setSeedKw] = useState("");
  const [researching, setResearching] = useState(false);
  const [researchResults, setResearchResults] = useState<ResearchKw[]>([]);
  const [researchErr, setResearchErr] = useState("");
  const [addingAll, setAddingAll] = useState(false);

  /* content plan tab */
  const [plan, setPlan] = useState<ContentPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planErr, setPlanErr] = useState("");

  /* auto-publish tab */
  const [apKw, setApKw] = useState("");
  const [apPublish, setApPublish] = useState(false);
  const [apLoading, setApLoading] = useState(false);
  const [apResult, setApResult] = useState<AutoPublishResult | null>(null);
  const [apErr, setApErr] = useState("");
  const [apProgress, setApProgress] = useState(0);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  /* strategy tab */
  const [generatingStrategy, setGeneratingStrategy] = useState(false);
  const [strategyErr, setStrategyErr] = useState("");

  /* on-page tab */
  const [onPageLoading, setOnPageLoading] = useState(false);
  const [selectedPage, setSelectedPage] = useState<OnPagePage | null>(null);

  /* site analysis tab */
  const [siteUrl, setSiteUrl] = useState("");
  const [siteAnalysis, setSiteAnalysis] = useState<SiteAnalysis | null>(null);
  const [siteAnalysisLoading, setSiteAnalysisLoading] = useState(false);
  const [siteAnalysisErr, setSiteAnalysisErr] = useState("");

  /* market keywords tab */
  const [marketService, setMarketService] = useState("");
  const [marketData, setMarketData] = useState<MarketKeywords | null>(null);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketErr, setMarketErr] = useState("");
  const [marketActiveCat, setMarketActiveCat] = useState<keyof MarketKeywords["categories"]>("global");

  /* clusters tab */
  const [clusters, setClusters] = useState<KeywordClusters | null>(null);
  const [clustersLoading, setClustersLoading] = useState(false);
  const [expandedCluster, setExpandedCluster] = useState<string | null>(null);

  /* competitor analysis tab */
  const [compKeyword, setCompKeyword] = useState("");
  const [compUrls, setCompUrls] = useState("");
  const [compAnalysis, setCompAnalysis] = useState<string | null>(null);
  const [compLoading, setCompLoading] = useState(false);
  const [compErr, setCompErr] = useState("");

  /* local seo tab */
  const [localSeoData, setLocalSeoData] = useState<string | null>(null);
  const [localSeoLoading, setLocalSeoLoading] = useState(false);
  const [localService, setLocalService] = useState("");

  /* offpage tab */
  const [offpageData, setOffpageData] = useState<string | null>(null);
  const [offpageLoading, setOffpageLoading] = useState(false);

  /* roadmap tab */
  const [roadmapData, setRoadmapData] = useState<{ roadmap: string; generated_at: string } | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);

  /* autopilot tab */
  const [autopilot, setAutopilot] = useState<AutopilotConfig | null>(null);
  const [autopilotLogs, setAutopilotLogs] = useState<AutopilotLog[]>([]);
  const [autopilotLoading, setAutopilotLoading] = useState(false);
  const [autopilotRunning, setAutopilotRunning] = useState(false);
  const [autopilotErr, setAutopilotErr] = useState("");
  const [autopilotPhase, setAutopilotPhase] = useState<"daily" | "weekly">("daily");
  const [runSteps, setRunSteps] = useState<AutopilotRunStep[]>([]);
  const [localConfig, setLocalConfig] = useState<Partial<AutopilotConfig>>({});

  /* auto-fix tab */
  const [seoHealth, setSeoHealth] = useState<SeoHealth | null>(null);
  const [seoFixes, setSeoFixes] = useState<SeoFixItem[]>([]);
  const [techIssues, setTechIssues] = useState<TechIssue[]>([]);
  const [siteAudit, setSiteAudit] = useState<SiteAudit | null>(null);
  const [siteAuditLoading, setSiteAuditLoading] = useState(false);
  const [siteAuditErr, setSiteAuditErr] = useState("");
  const [autoFixLoading, setAutoFixLoading] = useState(false);
  const [fixRunning, setFixRunning] = useState(false);
  const [techRunning, setTechRunning] = useState(false);
  const [autoFixTab, setAutoFixTab] = useState<"health" | "fixes" | "technical">("health");
  const [fixesFilter, setFixesFilter] = useState<"applied" | "pending" | "all">("applied");
  const [autoFixMsg, setAutoFixMsg] = useState("");

  /* ── Fetch ── */
  const fetchData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [kwRes, stratRes] = await Promise.allSettled([
        fetch(`${BACKEND}/api/dashboard/seo/keywords`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
        fetch(`${BACKEND}/api/dashboard/seo/strategy`,  { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      ]);
      if (kwRes.status === "fulfilled") setKeywords(Array.isArray(kwRes.value?.data) ? kwRes.value.data : []);
      if (stratRes.status === "fulfilled") {
        const s = stratRes.value?.data;
        setStrategy(s && typeof s === "object" && "id" in s ? (s as SeoStrategy) : null);
      }
    } finally { setLoading(false); }
  }, [token, BACKEND]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-seed agent inputs from tracked keywords + business context
  useEffect(() => {
    const siteDefault = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
    if (!siteUrl) setSiteUrl(siteDefault);

    if (keywords.length > 0) {
      // Pick the highest-volume keyword as the primary seed, fallback to first
      const seed = keywords.reduce((best, k) =>
        (k.search_volume ?? 0) > (best.search_volume ?? 0) ? k : best
      , keywords[0]).keyword;
      if (!marketService) setMarketService(seed);
      if (!compKeyword)   setCompKeyword(seed);
      if (!localService)  setLocalService(seed);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywords]);

  const fetchOnPage = useCallback(async () => {
    if (!token || onPages.length > 0) return;
    setOnPageLoading(true);
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/seo/on-page`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      setOnPages(Array.isArray(d?.data) ? d.data : []);
    } finally { setOnPageLoading(false); }
  }, [token, BACKEND, onPages.length]);

  useEffect(() => { if (activeTab === "on-page") fetchOnPage(); }, [activeTab, fetchOnPage]);

  // Auto-run agent tabs when first opened — agent self-seeds from business keywords
  useEffect(() => {
    if (activeTab === "clusters"  && !clusters      && !clustersLoading)  handleGenerateClusters();
    if (activeTab === "offpage"   && !offpageData   && !offpageLoading)   handleOffpageStrategy();
    if (activeTab === "roadmap"   && !roadmapData   && !roadmapLoading)   handleGrowthRoadmap();
    if (activeTab === "market"    && !marketData    && !marketLoading && keywords.length > 0) handleMarketResearch();
    if (activeTab === "local-seo" && !localSeoData  && !localSeoLoading  && keywords.length > 0) handleLocalSeo();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, keywords]);

  /* ── Autopilot fetch ── */
  const fetchAutopilot = useCallback(async () => {
    if (!token) return;
    setAutopilotLoading(true);
    try {
      const [statusRes, logsRes] = await Promise.allSettled([
        fetch(`${BACKEND}/api/dashboard/seo/autopilot/status`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${BACKEND}/api/dashboard/seo/autopilot/logs`,   { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ]);
      if (statusRes.status === "fulfilled") {
        const d = statusRes.value?.data;
        setAutopilot(d ?? null);
        setLocalConfig(d ?? {});
        const lastPhase = d?.last_run_result?.phase === "weekly" ? "weekly" : "daily";
        const lastSteps = normalizeAutopilotSteps(lastPhase, d?.last_run_result?.steps);
        setRunSteps(Array.isArray(d?.last_run_result?.steps) ? lastSteps : []);
      }
      if (logsRes.status === "fulfilled") setAutopilotLogs(Array.isArray(logsRes.value?.data) ? logsRes.value.data : []);
    } finally { setAutopilotLoading(false); }
  }, [token, BACKEND]);

  useEffect(() => { if (activeTab === "autopilot") fetchAutopilot(); }, [activeTab, fetchAutopilot]);

  /* ── Auto-Fix fetches ── */
  const fetchAutoFix = useCallback(async () => {
    if (!token) return;
    setAutoFixLoading(true);
    try {
      const [healthRes, fixesRes, techRes] = await Promise.allSettled([
        fetch(`${BACKEND}/api/dashboard/seo/health`,            { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${BACKEND}/api/dashboard/seo/fixes?status=all&limit=60`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${BACKEND}/api/dashboard/seo/technical/issues`,  { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ]);
      if (healthRes.status === "fulfilled") setSeoHealth(healthRes.value as SeoHealth ?? null);
      if (fixesRes.status  === "fulfilled") setSeoFixes(Array.isArray(fixesRes.value?.data) ? fixesRes.value.data : []);
      if (techRes.status   === "fulfilled") setTechIssues(Array.isArray(techRes.value?.data) ? techRes.value.data : []);
    } finally { setAutoFixLoading(false); }
  }, [token, BACKEND]);

  const fetchSiteAudit = useCallback(async () => {
    if (!token) return;
    setSiteAuditLoading(true); setSiteAuditErr("");
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/seo/audit`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      if (!r.ok || !d?.data) throw new Error(d?.message || "Live SEO audit unavailable");
      setSiteAudit(d.data as SiteAudit);
    } catch (e) {
      setSiteAuditErr(e instanceof Error ? e.message : "Live SEO audit unavailable");
    } finally { setSiteAuditLoading(false); }
  }, [token, BACKEND]);

  useEffect(() => { if (activeTab === "audit") fetchSiteAudit(); }, [activeTab, fetchSiteAudit]);

  useEffect(() => { if (activeTab === "auto-fix") fetchAutoFix(); }, [activeTab, fetchAutoFix]);

  const handleRunOnPageFix = async () => {
    if (!token || fixRunning) return;
    setFixRunning(true); setAutoFixMsg("");
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/seo/fix/run`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      setAutoFixMsg(d?.summary || "Done");
      await fetchAutoFix();
    } catch { setAutoFixMsg("Error running fix agent"); }
    finally { setFixRunning(false); }
  };

  const handleRunTechnicalAudit = async () => {
    if (!token || techRunning) return;
    setTechRunning(true); setAutoFixMsg("");
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/seo/technical/run`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      setAutoFixMsg(d?.summary || "Done");
      await fetchAutoFix();
    } catch { setAutoFixMsg("Error running technical audit"); }
    finally { setTechRunning(false); }
  };

  const handleAuditAction = async (action?: SiteAudit["issues"][number]["action"]) => {
    if (action === "content_plan") {
      setActiveTab("content-plan");
      return;
    }
    if (action === "on_page") {
      setActiveTab("auto-fix");
      setAutoFixTab("fixes");
      await handleRunOnPageFix();
      return;
    }
    if (action === "technical" || action === "pagespeed") {
      setActiveTab("auto-fix");
      setAutoFixTab("technical");
      await handleRunTechnicalAudit();
    }
  };

  const handleResolveTechIssue = async (id: number) => {
    if (!token) return;
    const res = await fetch(`${BACKEND}/api/dashboard/seo/alerts/${id}/resolve`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) { setAutoFixMsg("Could not resolve that issue"); return; }
    setTechIssues(prev => prev.map(i => i.id === id ? { ...i, resolved: true } : i));
  };

  const handleSaveAutopilotConfig = async () => {
    if (!localConfig) return;
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/autopilot/config`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: localConfig.enabled ?? false, blogs_per_day: localConfig.blogs_per_day ?? 1, auto_publish: localConfig.auto_publish ?? true, content_tone: localConfig.content_tone ?? "professional", seed_keyword: localConfig.seed_keyword ?? null }),
      });
      // A silently failed save here means blogs_per_day / auto_publish did not change.
      if (!res.ok) { setAutoFixMsg("Autopilot settings were NOT saved - please retry"); return; }
      await fetchAutopilot();
    } catch { /* silent */ }
  };

  const handleRunNow = async () => {
    setAutopilotRunning(true);
    setAutopilotErr("");
    setRunSteps(normalizeAutopilotSteps(autopilotPhase, null));

    try {
      // 5-minute timeout — AI blog generation takes 60-120 seconds
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000);

      const res = await fetch(`${BACKEND}/api/dashboard/seo/autopilot/run`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ phase: autopilotPhase }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { throw new Error(data.message || `Server error (${res.status})`); }
      const phase = data?.data?.phase === "weekly" ? "weekly" : autopilotPhase;
      setRunSteps(normalizeAutopilotSteps(phase, data?.data?.steps));
      await fetchAutopilot();
    } catch (e: unknown) {
      setRunSteps((prev) => prev.map((step, index) => (
        index === 0 && step.status === "pending"
          ? { ...step, status: "failed" as const, details: "Run failed before step-level results were returned." }
          : step
      )));
      const msg = e instanceof Error ? e.message : "Run failed";
      // Friendly error for network issues
      setAutopilotErr(
        msg.includes("abort") || msg.includes("fetch") || msg.includes("network")
          ? "Backend unreachable — make sure the backend server is running on port 8010"
          : msg
      );
    } finally { setAutopilotRunning(false); }
  };

  /* ── Keyword actions ── */
  const handleAddKeyword = async (kw?: string, vol?: number, diff?: number) => {
    const kwText = kw ?? newKw.trim();
    if (!kwText) return;
    setAddingKw(true);
    try {
      const body: Record<string, string | number> = { keyword: kwText };
      const urlVal = kw ? undefined : newUrl.trim();
      if (urlVal) body.target_url = urlVal;
      const volVal = vol ?? (newVol.trim() ? parseInt(newVol) : undefined);
      const diffVal = diff ?? (newDiff.trim() ? parseInt(newDiff) : undefined);
      if (volVal) body.search_volume = volVal;
      if (diffVal) body.difficulty = diffVal;
      const res = await fetch(`${BACKEND}/api/dashboard/seo/keywords`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        if (!kw) { setNewKw(""); setNewUrl(""); setNewVol(""); setNewDiff(""); }
        fetchData();
      }
    } finally { setAddingKw(false); }
  };

  const handleDeleteKeyword = async (id: number) => {
    if (!confirm("Remove this keyword from tracking?")) return;
    await fetch(`${BACKEND}/api/dashboard/seo/keywords/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setKeywords((prev) => prev.filter((k) => k.id !== id));
  };

  /* ── Keyword Research ── */
  const handleResearch = async () => {
    if (!seedKw.trim()) return;
    setResearching(true); setResearchErr(""); setResearchResults([]);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/keywords/research`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ seed: seedKw.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Research failed");
      setResearchResults(data.data || []);
    } catch (e: unknown) { setResearchErr(e instanceof Error ? e.message : "Research failed"); }
    finally { setResearching(false); }
  };

  const handleAddAllResearched = async () => {
    setAddingAll(true);
    for (const kw of researchResults) {
      await handleAddKeyword(kw.keyword, kw.volume, kw.difficulty);
      await new Promise((r) => setTimeout(r, 100));
    }
    setAddingAll(false);
    setResearchResults([]);
    fetchData();
    setActiveTab("keywords");
  };

  /* ── Content Plan ── */
  const handleGeneratePlan = async () => {
    setPlanLoading(true); setPlanErr("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/content-plan`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Plan generation failed");
      setPlan(data.data);
    } catch (e: unknown) { setPlanErr(e instanceof Error ? e.message : "Failed to generate plan"); }
    finally { setPlanLoading(false); }
  };

  /* ── Auto-Publish ── */
  const startProgressSim = () => {
    setApProgress(0);
    let p = 0;
    progressTimer.current = setInterval(() => {
      p += Math.random() * 4;
      if (p >= 92) { clearInterval(progressTimer.current!); p = 92; }
      setApProgress(Math.min(p, 92));
    }, 800);
  };

  const handleAutoPublish = async () => {
    if (!apKw.trim()) return;
    setApLoading(true); setApErr(""); setApResult(null);
    startProgressSim();
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/auto-publish`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: apKw.trim(), publish_immediately: apPublish }),
      });
      const data = await res.json();
      clearInterval(progressTimer.current!);
      setApProgress(100);
      if (!res.ok) throw new Error(data.error || "Auto-publish failed");
      setApResult(data);
      fetchData();
    } catch (e: unknown) {
      clearInterval(progressTimer.current!);
      setApProgress(0);
      setApErr(e instanceof Error ? e.message : "Auto-publish failed");
    } finally { setApLoading(false); }
  };

  /* ── AI Strategy ── */
  const handleGenerateStrategy = async () => {
    setGeneratingStrategy(true); setStrategyErr("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/strategy/generate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      const s = data?.data;
      if (s && typeof s === "object" && "id" in s) setStrategy(s as SeoStrategy);
      setActiveTab("strategy");
    } catch (e: unknown) { setStrategyErr(e instanceof Error ? e.message : "Generation failed"); }
    finally { setGeneratingStrategy(false); }
  };

  /* ── SEO Agent Handlers ── */
  const handleSiteAnalysis = async () => {
    if (!siteUrl.trim()) return;
    setSiteAnalysisLoading(true); setSiteAnalysisErr(""); setSiteAnalysis(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/analyze-website`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ url: siteUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setSiteAnalysis(data.data);
    } catch (e: unknown) { setSiteAnalysisErr(e instanceof Error ? e.message : "Analysis failed"); }
    finally { setSiteAnalysisLoading(false); }
  };

  const handleMarketResearch = async () => {
    if (!marketService.trim()) return;
    setMarketLoading(true); setMarketErr(""); setMarketData(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/market-keywords`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ service: marketService.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Research failed");
      setMarketData(data.data); setMarketActiveCat("global");
    } catch (e: unknown) { setMarketErr(e instanceof Error ? e.message : "Research failed"); }
    finally { setMarketLoading(false); }
  };

  const handleGenerateClusters = async () => {
    setClustersLoading(true); setClusters(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/keyword-clusters`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setClusters(data.data);
    } catch { /* silent */ }
    finally { setClustersLoading(false); }
  };

  const handleCompetitorAnalysis = async () => {
    if (!compKeyword.trim()) return;
    setCompLoading(true); setCompErr(""); setCompAnalysis(null);
    try {
      const competitors = compUrls.trim() ? compUrls.split(/[\n,]+/).map(s => s.trim()).filter(Boolean) : [];
      const res = await fetch(`${BACKEND}/api/dashboard/seo/competitor-analysis`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: compKeyword.trim(), competitors }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setCompAnalysis(data.data.analysis);
    } catch (e: unknown) { setCompErr(e instanceof Error ? e.message : "Analysis failed"); }
    finally { setCompLoading(false); }
  };

  const handleLocalSeo = async () => {
    setLocalSeoLoading(true); setLocalSeoData(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/local-seo`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ service: localService.trim() || "digital marketing" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setLocalSeoData(data.data.strategy);
    } catch { /* silent */ }
    finally { setLocalSeoLoading(false); }
  };

  const handleOffpageStrategy = async () => {
    setOffpageLoading(true); setOffpageData(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/offpage-strategy`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setOffpageData(data.data.strategy);
    } catch { /* silent */ }
    finally { setOffpageLoading(false); }
  };

  const handleGrowthRoadmap = async () => {
    setRoadmapLoading(true); setRoadmapData(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/seo/growth-roadmap`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setRoadmapData(data.data);
    } catch { /* silent */ }
    finally { setRoadmapLoading(false); }
  };

  /* ── Computed ── */
  const filteredKw = keywords
    .filter((k) => kwFilter === "all" || k.status === kwFilter)
    .sort((a, b) => {
      if (kwSort === "position")   return (a.current_position ?? 999) - (b.current_position ?? 999);
      if (kwSort === "difficulty") return (a.difficulty ?? 0) - (b.difficulty ?? 0);
      return 0;
    });

  const kwStats = {
    total: keywords.length,
    top10: keywords.filter((k) => k.current_position !== null && k.current_position <= 10).length,
    top3:  keywords.filter((k) => k.current_position !== null && k.current_position <= 3).length,
    avgPos: keywords.filter((k) => k.current_position).length > 0
      ? Math.round(keywords.filter((k) => k.current_position).reduce((s, k) => s + (k.current_position ?? 0), 0) / keywords.filter((k) => k.current_position).length)
      : null,
  };

  /* ═══════════════════════════════════
     RENDER
  ═══════════════════════════════════ */
  return (
    <div className="dash-page">

      {/* Header */}
      <div className="seo-hdr">
        <div>
          <h1 className="dash-page__title">SEO AI Agent 🤖</h1>
          <p className="dash-page__subtitle">50-year expert · 15-step autonomous workflow · Keyword research · Content · On-page · Off-page · Local SEO · Growth Roadmap</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button className="btn btn-outline" onClick={() => setActiveTab("auto-publish")}>
            🚀 Auto-Publish Blog
          </button>
          <button className="btn btn-primary" onClick={handleGenerateStrategy} disabled={generatingStrategy}>
            {generatingStrategy ? "⏳ Generating…" : "🤖 Generate AI Strategy"}
          </button>
        </div>
      </div>

      {(globalErr || strategyErr) && <div className="seo-error">⚠ {globalErr || strategyErr}</div>}

      {/* Keyword Stats */}
      <div className="kw-stats">
        {[
          { label: "Tracking",     value: kwStats.total,  color: "var(--color-text-primary)", icon: "🔍" },
          { label: "Top 3",        value: kwStats.top3,   color: "#2563EB", icon: "🥇" },
          { label: "Top 10",       value: kwStats.top10,  color: "#FFB800", icon: "📈" },
          { label: "Avg Position", value: kwStats.avgPos !== null ? `#${kwStats.avgPos}` : "—", color: "#4338CA", icon: "📊" },
        ].map((s) => (
          <div key={s.label} className="kw-stat card">
            <div className="kw-stat__icon">{s.icon}</div>
            <div className="kw-stat__val" style={{ color: s.color }}>{s.value}</div>
            <div className="kw-stat__lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="seo-tabs">
        {([
          { key: "keywords",     label: "🔍 Keywords",      group: "track" },
          { key: "research",     label: "🧪 Research",      group: "track" },
          { key: "market",       label: "🌍 Market",        group: "discover" },
          { key: "clusters",     label: "🔗 Clusters",      group: "discover" },
          { key: "competitors",  label: "🥊 Competitors",   group: "discover" },
          { key: "content-plan", label: "📅 Content Plan",  group: "content" },
          { key: "auto-publish", label: "🚀 Auto-Publish",  group: "content" },
          { key: "on-page",      label: "🔧 On-Page",       group: "optimize" },
          { key: "local-seo",    label: "📍 Local SEO",     group: "optimize" },
          { key: "offpage",      label: "🔗 Off-Page",      group: "optimize" },
          { key: "strategy",     label: "📋 AI Strategy",   group: "plan" },
          { key: "roadmap",      label: "🗺️ Roadmap",       group: "plan" },
          { key: "site-analysis",label: "🌐 Site Analysis", group: "plan" },
          { key: "audit",        label: "✅ Site Health",   group: "plan" },
          { key: "autopilot",    label: "🤖 Autopilot",     group: "plan" },
          { key: "auto-fix",     label: "🔧 Auto-Fix",      group: "plan" },
        ] as const).map(({ key, label }) => (
          <button key={key} className={`seo-tab ${activeTab === key ? "active" : ""}`} onClick={() => setActiveTab(key as Tab)}>
            {label}
            {key === "strategy"    && strategy      && <span className="tab-dot" />}
            {key === "roadmap"     && roadmapData   && <span className="tab-dot" />}
            {key === "site-analysis" && siteAnalysis && <span className="tab-dot" />}
            {key === "autopilot"   && autopilot?.enabled && <span className="tab-dot" style={{ background: "#2563EB" }} />}
            {key === "auto-fix"    && seoHealth && seoHealth.alerts.critical > 0 && <span className="tab-dot" style={{ background: "#7C3AED" }} />}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════
          TAB: KEYWORDS
      ═══════════════════════════════════ */}
      {activeTab === "keywords" && (
        <div>
          <div className="add-kw-card card">
            <div className="add-kw-title">Track a New Keyword</div>
            <div className="add-kw-grid">
              <input className="kw-input" placeholder="e.g. best seo agency india" value={newKw} onChange={(e) => setNewKw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAddKeyword()} />
              <input className="kw-input" placeholder="Target URL (optional)" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
              <input className="kw-input" placeholder="Monthly volume" type="number" value={newVol} onChange={(e) => setNewVol(e.target.value)} style={{ flex: "0 0 140px" }} />
              <input className="kw-input" placeholder="Difficulty /100" type="number" min="0" max="100" value={newDiff} onChange={(e) => setNewDiff(e.target.value)} style={{ flex: "0 0 130px" }} />
              <button className="btn btn-primary" onClick={() => handleAddKeyword()} disabled={addingKw || !newKw.trim()}>
                {addingKw ? "Adding…" : "+ Add"}
              </button>
            </div>
          </div>
          <div className="kw-controls">
            <div className="kw-filter-btns">
              {(["all", "tracking", "paused"] as const).map((f) => (
                <button key={f} className={`filter-btn ${kwFilter === f ? "active" : ""}`} onClick={() => setKwFilter(f)}>
                  {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <select className="kw-sort-sel" value={kwSort} onChange={(e) => setKwSort(e.target.value as typeof kwSort)}>
              <option value="added">Sort: Date Added</option>
              <option value="position">Sort: Position</option>
              <option value="difficulty">Sort: Difficulty</option>
            </select>
          </div>
          <div className="dash-table-wrap" style={{ marginTop: "1rem" }}>
            <table className="dash-table">
              <thead><tr><th>Keyword</th><th>Target URL</th><th>Position</th><th>Change</th><th>Volume</th><th>Difficulty</th><th>Status</th><th /></tr></thead>
              <tbody>
                {loading ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 8 }).map((_, j) => <td key={j}><div className="tbl-skel" /></td>)}</tr>
                )) : filteredKw.length === 0 ? (
                  <tr><td colSpan={8} className="empty-cell">
                    <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔍</div>
                    {keywords.length === 0 ? <>No keywords tracked yet. Add one above or use <button className="link-btn" onClick={() => setActiveTab("research")}>AI Research →</button></> : "No keywords match the filter."}
                  </td></tr>
                ) : filteredKw.map((kw) => {
                  const change = kw.current_position && kw.previous_position ? kw.previous_position - kw.current_position : null;
                  return (
                    <tr key={kw.id}>
                      <td><span className="kw-text">{kw.keyword}</span></td>
                      <td className="muted-cell" style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {kw.target_url ? <a href={kw.target_url} target="_blank" rel="noopener noreferrer" className="url-link">{kw.target_url}</a> : "—"}
                      </td>
                      <td><span className="pos-badge" style={{ color: posColor(kw.current_position) }}>{kw.current_position ? `#${kw.current_position}` : "—"}</span></td>
                      <td>{change !== null ? <span className="change-badge" style={{ color: change > 0 ? "#2563EB" : change < 0 ? "#7C3AED" : "var(--color-text-muted)" }}>{change > 0 ? `▲ ${change}` : change < 0 ? `▼ ${Math.abs(change)}` : "→"}</span> : "—"}</td>
                      <td className="muted-cell">{kw.search_volume?.toLocaleString() || "—"}</td>
                      <td>{kw.difficulty ? <div className="diff-bar-wrap"><div className="diff-bar"><div className="diff-fill" style={{ width: `${kw.difficulty}%`, background: diffColor(kw.difficulty) }} /></div><span style={{ color: diffColor(kw.difficulty), fontSize: "0.72rem", fontWeight: 700 }}>{kw.difficulty}</span></div> : "—"}</td>
                      <td><span className={`kw-status ${kw.status}`}>{kw.status}</span></td>
                      <td><button className="del-btn" onClick={() => handleDeleteKeyword(kw.id)}>✕</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: KEYWORD RESEARCH
      ═══════════════════════════════════ */}
      {activeTab === "research" && (
        <div>
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
            <div className="add-kw-title">AI Keyword Research</div>
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "1rem" }}>Enter a seed topic and the AI will generate 15 high-value, rankable keywords with volume, difficulty, and content angles.</p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <input className="kw-input" style={{ flex: 1, minWidth: 220 }} placeholder="e.g. digital marketing, SEO agency India, web design" value={seedKw}
                onChange={(e) => setSeedKw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleResearch()} />
              <button className="btn btn-primary" onClick={handleResearch} disabled={researching || !seedKw.trim()}>
                {researching ? "⏳ Researching…" : "🧪 Research Keywords"}
              </button>
            </div>
            {researchErr && <div className="seo-error" style={{ marginTop: "1rem" }}>⚠ {researchErr}</div>}
          </div>

          {researchResults.length > 0 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Found {researchResults.length} Keywords for &ldquo;{seedKw}&rdquo;</h3>
                <button className="btn btn-primary" onClick={handleAddAllResearched} disabled={addingAll} style={{ fontSize: "0.78rem" }}>
                  {addingAll ? "Adding…" : `⊕ Add All ${researchResults.length} to Tracking`}
                </button>
              </div>
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Keyword</th><th>Est. Volume</th><th>Difficulty</th><th>Intent</th><th>Content Angle</th><th /></tr></thead>
                  <tbody>
                    {researchResults.map((kw, i) => (
                      <tr key={i}>
                        <td><span className="kw-text">{kw.keyword}</span></td>
                        <td className="muted-cell">{kw.volume.toLocaleString()}</td>
                        <td>
                          <div className="diff-bar-wrap">
                            <div className="diff-bar"><div className="diff-fill" style={{ width: `${kw.difficulty}%`, background: diffColor(kw.difficulty) }} /></div>
                            <span style={{ color: diffColor(kw.difficulty), fontSize: "0.72rem", fontWeight: 700 }}>{kw.difficulty}</span>
                          </div>
                        </td>
                        <td><span className="intent-badge" style={{ background: `${INTENT_COLORS[kw.intent]}18`, color: INTENT_COLORS[kw.intent], border: `1px solid ${INTENT_COLORS[kw.intent]}30` }}>{kw.intent}</span></td>
                        <td className="muted-cell" style={{ maxWidth: 260, fontSize: "0.78rem" }}>{kw.angle}</td>
                        <td>
                          <button className="mini-add-btn" onClick={() => handleAddKeyword(kw.keyword, kw.volume, kw.difficulty)} disabled={addingKw}>
                            + Track
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: CONTENT PLAN
      ═══════════════════════════════════ */}
      {activeTab === "content-plan" && (
        <div>
          {!plan ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>📅</div>
              <h3>Generate Your Monthly Content Plan</h3>
              <p>The AI will analyze your tracked keywords and site data, then recommend exactly how many blogs to publish this month — with a week-by-week calendar of specific titles, target keywords, and priorities.</p>
              <button className="btn btn-primary" onClick={handleGeneratePlan} disabled={planLoading}>
                {planLoading ? "⏳ Building Plan…" : "📅 Generate Content Plan"}
              </button>
              {planErr && <div className="seo-error">⚠ {planErr}</div>}
            </div>
          ) : (
            <div>
              {/* Plan summary */}
              <div className="plan-summary-row">
                <div className="plan-count-card card">
                  <div style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Recommended This Month</div>
                  <div style={{ fontSize: "3rem", fontWeight: 800, color: "#2563EB", fontFamily: "var(--font-display)", lineHeight: 1 }}>{plan.blogs_per_month}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>blogs to publish</div>
                </div>
                <div className="card" style={{ flex: 1, padding: "1.25rem" }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>Why This Number</div>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: "1rem" }}>{plan.reasoning}</p>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>Monthly Goals</div>
                  {plan.monthly_goals?.map((g, i) => <div key={i} style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", padding: "0.25rem 0", borderBottom: "1px solid var(--color-border)", display: "flex", gap: "0.5rem" }}><span style={{ color: "#2563EB" }}>→</span>{g}</div>)}
                </div>
              </div>

              {/* Calendar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "1.5rem 0 0.75rem" }}>
                <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>📆 Publishing Calendar</h3>
                <button className="btn btn-outline" onClick={() => { setPlan(null); handleGeneratePlan(); }} disabled={planLoading} style={{ fontSize: "0.78rem" }}>🔄 Regenerate</button>
              </div>

              <div className="plan-calendar">
                {(plan.calendar || []).map((item, i) => (
                  <div key={i} className="plan-card card">
                    <div className="plan-week">Week {item.week}</div>
                    <div className="plan-title">{item.title}</div>
                    <div className="plan-meta-row">
                      <span className="plan-kw-tag">{item.keyword}</span>
                      <span className="plan-type">{item.type}</span>
                      <span className="plan-priority" style={{ background: `${PRIORITY_COLORS[item.priority] ?? "#888"}18`, color: PRIORITY_COLORS[item.priority] ?? "#888", border: `1px solid ${PRIORITY_COLORS[item.priority] ?? "#888"}30` }}>{item.priority}</span>
                    </div>
                    <div className="plan-diff-row">
                      <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>Difficulty:</span>
                      <div className="diff-bar" style={{ flex: 1 }}><div className="diff-fill" style={{ width: `${item.difficulty ?? 40}%`, background: diffColor(item.difficulty ?? 40) }} /></div>
                      <span style={{ fontSize: "0.7rem", color: diffColor(item.difficulty ?? 40) }}>{item.difficulty ?? 40}</span>
                    </div>
                    <p className="plan-reason">{item.reason}</p>
                    <button className="mini-add-btn" style={{ alignSelf: "flex-start" }} onClick={() => { setApKw(item.keyword); setActiveTab("auto-publish"); }}>
                      🚀 Auto-Publish This
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: AUTO-PUBLISH
      ═══════════════════════════════════ */}
      {activeTab === "auto-publish" && (
        <div>
          <div className="ap-grid">
            {/* Input panel */}
            <div className="card ap-input-card">
              <h3 className="ap-title">🚀 Auto-Publish Blog</h3>
              <p className="ap-desc">Enter a keyword. The AI generates a full 1,200+ word, SEO-optimised, human-tone blog post with schema markup — and optionally publishes it immediately.</p>

              <div className="ap-field">
                <label>Target Keyword</label>
                <input className="kw-input" style={{ width: "100%" }} placeholder="e.g. best SEO agency in Delhi"
                  value={apKw} onChange={(e) => setApKw(e.target.value)} />
                <div className="ap-hint">Or pick from tracked keywords:</div>
                <div className="ap-kw-pills">
                  {keywords.slice(0, 8).map((k) => (
                    <button key={k.id} className={`ap-pill ${apKw === k.keyword ? "active" : ""}`} onClick={() => setApKw(k.keyword)}>
                      {k.keyword}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ap-toggle-row">
                <input type="checkbox" checked={apPublish} onChange={(e) => setApPublish(e.target.checked)} />
                <span>
                  <strong>Publish immediately</strong>
                  <span className="ap-toggle-desc">Blog goes live the moment generation finishes</span>
                </span>
              </label>
              {!apPublish && <div className="ap-info-note">Without this, the blog is saved as <code>AI Review</code> — you can review and publish from the Blogs dashboard.</div>}

              <button className="btn btn-primary" style={{ width: "100%", marginTop: "1.25rem" }} onClick={handleAutoPublish} disabled={apLoading || !apKw.trim()}>
                {apLoading ? "⏳ Generating Blog…" : "🤖 Generate & Publish"}
              </button>

              {/* Progress bar */}
              {apLoading && (
                <div className="ap-progress-wrap">
                  <div className="ap-progress-bar">
                    <div className="ap-progress-fill" style={{ width: `${apProgress}%` }} />
                  </div>
                  <div className="ap-progress-steps">
                    {["Outline", "Sections", "Humanize", "SEO Pass", "Publish"].map((step, i) => (
                      <span key={step} style={{ color: apProgress >= (i + 1) * 20 ? "#2563EB" : "var(--color-text-muted)", fontSize: "0.65rem" }}>{step}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", textAlign: "center", marginTop: "0.5rem" }}>
                    This takes 2–3 minutes. Please wait…
                  </div>
                </div>
              )}

              {apErr && <div className="seo-error" style={{ marginTop: "1rem" }}>⚠ {apErr}</div>}
            </div>

            {/* Result panel */}
            <div className="ap-result-panel">
              {apResult ? (
                <div className="card ap-result-card">
                  <div className="ap-result-status" style={{ color: apResult.published ? "#2563EB" : "#FFB800" }}>
                    {apResult.published ? "✓ Published Live" : "⏸ Saved for Review"}
                  </div>
                  <h3 className="ap-result-title">{apResult.blog.title}</h3>
                  <div className="ap-result-metrics">
                    {[
                      { label: "Words",      value: apResult.word_count.toLocaleString() },
                      { label: "Read Time",  value: `${apResult.reading_time} min` },
                      { label: "AI Score",   value: `${apResult.ai_tone_score}%`, color: apResult.ai_tone_score <= 5 ? "#2563EB" : apResult.ai_tone_score <= 15 ? "#FFB800" : "#7C3AED" },
                    ].map((m) => (
                      <div key={m.label} className="ap-metric">
                        <div style={{ fontSize: "1.2rem", fontWeight: 800, color: m.color ?? "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{m.value}</div>
                        <div style={{ fontSize: "0.68rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="ap-result-note">{apResult.message}</div>
                  {!apResult.published && (
                    <a href="/dashboard/blogs" className="btn btn-outline" style={{ display: "block", textAlign: "center", marginTop: "0.75rem", textDecoration: "none", fontSize: "0.8rem" }}>
                      Review in Blogs Dashboard →
                    </a>
                  )}
                  {apResult.published && (
                    <a href={`/blog/${apResult.blog.slug}`} target="_blank" rel="noopener" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginTop: "0.75rem", textDecoration: "none", fontSize: "0.8rem" }}>
                      View Published Blog →
                    </a>
                  )}
                  <button className="btn btn-outline" style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem" }} onClick={() => { setApResult(null); setApKw(""); }}>
                    Generate Another Blog
                  </button>
                </div>
              ) : (
                <div className="ap-empty-panel card">
                  <div style={{ fontSize: "3rem" }}>✍️</div>
                  <h3>What You&apos;ll Get</h3>
                  <div className="ap-features-list">
                    {[
                      ["📝", "1,200–2,000 word article"],
                      ["🧠", "Human tone (<5% AI detection score)"],
                      ["🔍", "Keyword-optimised H1, H2s, meta"],
                      ["❓", "FAQ section with schema markup"],
                      ["📊", "LSI keywords woven naturally"],
                      ["✅", "Article + FAQ structured data"],
                    ].map(([icon, label]) => (
                      <div key={label as string} className="ap-feature">
                        <span>{icon}</span><span>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: AI STRATEGY
      ═══════════════════════════════════ */}
      {activeTab === "strategy" && (
        <div>
          {!strategy ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>🤖</div>
              <h3>No AI Strategy Generated Yet</h3>
              <p>Add your target keywords, then click &ldquo;Generate AI Strategy&rdquo; to get a custom 90-day SEO growth roadmap.</p>
              <button className="btn btn-primary" onClick={handleGenerateStrategy} disabled={generatingStrategy || keywords.length === 0}>
                {generatingStrategy ? "Generating…" : keywords.length === 0 ? "Add Keywords First ↑" : "🚀 Generate My Strategy"}
              </button>
            </div>
          ) : (
            <div className="strategy-card card">
              <div className="strategy-head">
                <div>
                  <h3>{strategy.title}</h3>
                  <div style={{ marginTop: "0.4rem", display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <span className="strat-badge">{strategy.status}</span>
                    <span className="strat-date">{safeDate(strategy.created_at)}</span>
                  </div>
                  {strategy.keywords && strategy.keywords.length > 0 && (
                    <div className="strat-kw-list">
                      {strategy.keywords.slice(0, 6).map((k) => <span key={k} className="strat-kw-tag">{k}</span>)}
                      {strategy.keywords.length > 6 && <span className="strat-kw-tag">+{strategy.keywords.length - 6} more</span>}
                    </div>
                  )}
                </div>
                <button className="btn btn-outline" onClick={handleGenerateStrategy} disabled={generatingStrategy}>
                  {generatingStrategy ? "Regenerating…" : "🔄 Regenerate"}
                </button>
              </div>
              <div className="strategy-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(strategy.summary || "") }} />
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: ON-PAGE SEO
      ═══════════════════════════════════ */}
      {activeTab === "on-page" && (
        <div style={{ display: "flex", gap: "1.25rem" }}>
          {/* List */}
          <div style={{ flex: "0 0 340px", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
              Published Pages ({onPages.length})
            </div>
            {onPageLoading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="tbl-skel" style={{ height: 56, borderRadius: 8 }} />) :
              onPages.length === 0 ? (
                <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
                  No published blogs yet. <br />Publish some blogs to see on-page analysis.
                </div>
              ) : onPages.map((p) => (
                <button key={p.id} className={`on-page-row ${selectedPage?.id === p.id ? "active" : ""}`} onClick={() => setSelectedPage(p === selectedPage ? null : p)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <span className="on-page-title">{p.title}</span>
                    <span className="on-page-score" style={{ color: p.score >= 80 ? "#2563EB" : p.score >= 60 ? "#FFB800" : "#7C3AED" }}>{p.score}</span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.35rem", alignItems: "center" }}>
                    {p.target_keyword && <span className="plan-kw-tag" style={{ fontSize: "0.62rem" }}>{p.target_keyword}</span>}
                    <span style={{ fontSize: "0.65rem", color: "var(--color-text-muted)" }}>{p.word_count} words · {p.issue_count} issues</span>
                  </div>
                </button>
              ))
            }
            {onPages.length > 0 && <button className="btn btn-outline" style={{ fontSize: "0.75rem", marginTop: "0.5rem" }} onClick={() => { setOnPages([]); fetchOnPage(); }}>🔄 Re-analyze</button>}
          </div>

          {/* Detail */}
          <div style={{ flex: 1 }}>
            {!selectedPage ? (
              <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-secondary)" }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔧</div>
                Select a page to see its on-page SEO analysis
              </div>
            ) : (
              <div className="card" style={{ padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>{selectedPage.title}</h3>
                    <a href={selectedPage.url} target="_blank" rel="noopener noreferrer" className="url-link" style={{ fontSize: "0.75rem" }}>{selectedPage.url}</a>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "2.5rem", fontWeight: 800, fontFamily: "var(--font-display)", color: selectedPage.score >= 80 ? "#2563EB" : selectedPage.score >= 60 ? "#FFB800" : "#7C3AED", lineHeight: 1 }}>{selectedPage.score}</div>
                    <div style={{ fontSize: "0.62rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>SEO Score</div>
                  </div>
                </div>

                {selectedPage.issues.length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#2563EB", fontSize: "0.875rem" }}>✓ No issues found — this page is well-optimised!</div>
                ) : (
                  <div>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>{selectedPage.issues.length} Issues Found</div>
                    {selectedPage.issues.map((issue, i) => (
                      <div key={i} className="on-issue-row">
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                          <span className={`issue-dot ${issue.severity === "critical" ? "high" : issue.severity === "warning" ? "medium" : "low"}`} style={{ marginTop: 4 }} />
                          <div>
                            <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{issue.message}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "0.2rem" }}>→ {issue.fix}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: SITE HEALTH (Audit + Checklist)
      ═══════════════════════════════════ */}
      {activeTab === "audit" && (
        <div>
          {siteAuditErr && <div className="seo-error">⚠ {siteAuditErr}</div>}
          {siteAuditLoading && <div className="card" style={{ padding: "1rem", marginBottom: "1rem" }}>Running live SEO audit…</div>}
          <div className="audit-grid">
            {[
              { title: "Core Web Vitals", score: siteAudit?.core_web_vitals?.score ?? 0, color: (siteAudit?.core_web_vitals?.score ?? 0) >= 80 ? "#2563EB" : "#FFB800", icon: "⚡", items: [
                `LCP: ${siteAudit?.core_web_vitals?.lcp ?? "Not measured"}`,
                `INP/FID: ${siteAudit?.core_web_vitals?.inp ?? siteAudit?.core_web_vitals?.fid ?? "Not measured"}`,
                `CLS: ${siteAudit?.core_web_vitals?.cls ?? "Not measured"}`,
              ] },
              { title: "Mobile Usability", score: siteAudit?.mobile_score ?? 0, color: (siteAudit?.mobile_score ?? 0) >= 90 ? "#2563EB" : "#FFB800", icon: "📱", items: [
                siteAudit?.mobile_score == null ? "Live PageSpeed data unavailable" : `Mobile performance: ${siteAudit.mobile_score}/100`,
                "Measured from live production URL",
              ] },
              { title: "Technical SEO", score: siteAudit?.technical_score ?? 0, color: (siteAudit?.technical_score ?? 0) >= 80 ? "#2563EB" : "#FFB800", icon: "🔧", items: [
                `${siteAudit?.published_pages ?? 0} published pages checked`,
                `${siteAudit?.open_alerts ?? 0} unresolved technical alerts`,
              ] },
              { title: "Page Speed", score: siteAudit?.pagespeed_score ?? 0, color: (siteAudit?.pagespeed_score ?? 0) >= 80 ? "#2563EB" : "#FFB800", icon: "🚀", items: [
                siteAudit?.pagespeed_score == null ? "Live PageSpeed data unavailable" : `Mobile score: ${siteAudit.pagespeed_score}/100`,
                siteAudit?.last_checked ? `Checked ${safeDate(siteAudit.last_checked)}` : "Not checked yet",
              ] },
            ].map((a) => (
              <div key={a.title} className="audit-card card">
                <div className="audit-icon">{a.icon}</div>
                <div className="audit-score-wrap">
                  <svg viewBox="0 0 36 36" className="audit-ring">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--color-border)" strokeWidth="2.5" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke={a.color} strokeWidth="2.5"
                      strokeDasharray={`${a.score} 100`} strokeLinecap="round"
                      style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
                  </svg>
                  <span className="audit-score" style={{ color: a.color }}>{a.score}</span>
                </div>
                <div className="audit-title">{a.title}</div>
                <div className="audit-items">{a.items.map((item) => <div key={item} className="audit-item">{item}</div>)}</div>
              </div>
            ))}
          </div>

          <div className="audit-issues-row">
            {/* Issues */}
            <div className="card" style={{ flex: 1, padding: "1.5rem" }}>
              <h4 style={{ marginBottom: "1rem", fontSize: "0.9rem", fontWeight: 700 }}>⚠ Technical Issues</h4>
              {!siteAudit && !siteAuditLoading && <div className="issue-text">Run the live audit to see measured issues.</div>}
              {siteAudit?.issues.length === 0 && <div className="issue-text">✓ No measured issues found.</div>}
              {(siteAudit?.issues ?? []).map((issue, index) => (
                (() => {
                  const action = inferAuditAction(issue);
                  const priority = inferAuditPriority(issue);
                  return <div key={`issue-${index}`} className="issue-row">
                  <span className={`issue-dot ${priority === "high" ? "high" : priority === "medium" ? "medium" : "low"}`} />
                  <span className="issue-text" style={{ flex: 1 }}>
                    <span style={{ display: "flex", gap: "0.4rem", alignItems: "center", flexWrap: "wrap" }}>
                      {issue.message}
                      <small className="strat-badge" style={{ color: priority === "high" ? "#7C3AED" : "#B45309" }}>{priority} priority</small>
                    </span>
                    <small style={{ display: "block", marginTop: 4, opacity: 0.75 }}>→ {issue.fix}{issue.impact ? ` · Impact: ${issue.impact}` : ""}</small>
                  </span>
                  <button className="btn btn-outline" style={{ fontSize: "0.7rem", padding: "0.35rem 0.55rem", whiteSpace: "nowrap" }} onClick={() => handleAuditAction(action)}>
                    {action === "content_plan" ? "Plan content" : action === "on_page" ? "Run on-page fix" : "Run technical check"}
                  </button>
                </div>;
                })()
              ))}
            </div>

            {/* Checklist */}
            <div className="card" style={{ flex: 1, padding: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: "0.9rem" }}>Live audit summary</h4>
                  <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "0.2rem" }}>{siteAudit ? `${siteAudit.published_pages} published pages measured` : "No live measurement yet"}</p>
                </div>
                <div className="progress-ring-sm" style={{ background: `conic-gradient(#2563EB ${(siteAudit?.technical_score ?? 0) * 3.6}deg, var(--color-border) 0)` }}>
                  <div className="progress-pct">{siteAudit?.technical_score ?? 0}</div>
                </div>
              </div>
              <div className="checklist-groups">
                <div className="checklist-group">
                  <div className="checklist-group__title"><span className="priority-dot high" />Measured next actions</div>
                  {(siteAudit?.issues ?? []).slice(0, 6).map((issue, index) => (
                    <div key={`next-${index}`} className="checklist-item"><span className="check-icon">→</span><span>{issue.fix}</span></div>
                  ))}
                  {siteAudit && siteAudit.issues.length === 0 && <div className="checklist-item done"><span className="check-icon">✓</span><span>No live issues detected</span></div>}
                  {!siteAudit && <div className="checklist-item"><span className="check-icon">○</span><span>Open this tab to run the live audit</span></div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: SITE ANALYSIS (Steps 1+2)
      ═══════════════════════════════════ */}
      {activeTab === "site-analysis" && (
        <div>
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
            <div className="add-kw-title">Step 1+2 — Website Analysis & Service Detection</div>
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "1rem" }}>
              Auto-filled with your site URL. The AI agent crawls your website, identifies all services, target customers, key pages, and SEO opportunities.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <input className="kw-input" style={{ flex: 1, minWidth: 260 }} placeholder="https://yourdomain.com"
                value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSiteAnalysis()} />
              <button className="btn btn-primary" onClick={handleSiteAnalysis} disabled={siteAnalysisLoading || !siteUrl.trim()}>
                {siteAnalysisLoading ? "⏳ Analyzing…" : "🌐 Analyze Website"}
              </button>
            </div>
            {siteAnalysisErr && <div className="seo-error" style={{ marginTop: "1rem" }}>⚠ {siteAnalysisErr}</div>}
          </div>
          {siteAnalysis && (
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className="card" style={{ padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: "1.05rem" }}>{siteAnalysis.business_name}</h3>
                    <p style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>{siteAnalysis.url}</p>
                  </div>
                  <span className="strat-badge">{siteAnalysis.business_model.replace(/_/g, " ")}</span>
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: 1.7, marginBottom: "1.25rem" }}>{siteAnalysis.summary}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
                  {[
                    { label: "Primary Services",   items: siteAnalysis.primary_services,   color: "#2563EB" },
                    { label: "Secondary Services",  items: siteAnalysis.secondary_services,  color: "#4338CA" },
                    { label: "Target Customers",    items: siteAnalysis.target_customers,    color: "#7C3AED" },
                  ].map((col) => (
                    <div key={col.label}>
                      <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>{col.label}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                        {col.items.map((item) => (
                          <span key={item} style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem", background: `${col.color}15`, border: `1px solid ${col.color}30`, color: col.color, borderRadius: "100px" }}>{item}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem" }}>
                <div className="card" style={{ padding: "1.25rem" }}>
                  <div className="add-kw-title" style={{ marginBottom: "0.75rem" }}>Key Pages to Optimize</div>
                  {siteAnalysis.key_pages.map((p) => (
                    <div key={p.url} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--color-border)", fontSize: "0.8rem" }}>
                      <span style={{ color: "#2563EB", fontFamily: "monospace" }}>{p.url}</span>
                      <span style={{ color: p.importance === "critical" ? "#7C3AED" : p.importance === "high" ? "#FFB800" : "var(--color-text-muted)", fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase" }}>{p.importance}</span>
                    </div>
                  ))}
                </div>
                <div className="card" style={{ padding: "1.25rem" }}>
                  <div className="add-kw-title" style={{ marginBottom: "0.75rem" }}>SEO Opportunities Found</div>
                  {siteAnalysis.seo_opportunities.map((opp, i) => (
                    <div key={i} style={{ display: "flex", gap: "0.6rem", padding: "0.5rem 0", borderBottom: "1px solid var(--color-border)", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                      <span style={{ color: "#2563EB", fontWeight: 700, flexShrink: 0 }}>→</span>
                      <span>{opp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: MARKET KEYWORDS (Steps 3+4)
      ═══════════════════════════════════ */}
      {activeTab === "market" && (
        <div>
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
            <div className="add-kw-title">Steps 3+4 — Global & Local Market Keyword Discovery</div>
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "1rem" }}>
              Auto-seeded from your tracked keywords. Edit the service below to research a different topic.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
                <input className="kw-input" style={{ width: "100%" }} placeholder="Auto-detecting from your keywords…"
                  value={marketService} onChange={(e) => setMarketService(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleMarketResearch()} />
                {keywords.length > 0 && !marketLoading && (
                  <span style={{ position: "absolute", right: "0.6rem", top: "50%", transform: "translateY(-50%)", fontSize: "0.65rem", color: "#2563EB", fontWeight: 700, pointerEvents: "none" }}>auto</span>
                )}
              </div>
              <button className="btn btn-primary" onClick={handleMarketResearch} disabled={marketLoading || !marketService.trim()}>
                {marketLoading ? "⏳ Discovering…" : "🌍 Discover"}
              </button>
            </div>
            {marketErr && <div className="seo-error" style={{ marginTop: "1rem" }}>⚠ {marketErr}</div>}
          </div>
          {marketData && (
            <div>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>{marketData.total_keywords} keywords for &ldquo;{marketData.service}&rdquo;</span>
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginLeft: "auto" }}>
                  {(["global", "local_india", "city_specific", "long_tail", "questions", "commercial"] as const).map((cat) => (
                    <button key={cat} className={`filter-btn ${marketActiveCat === cat ? "active" : ""}`} onClick={() => setMarketActiveCat(cat)} style={{ fontSize: "0.7rem" }}>
                      {cat.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Keyword</th><th>Volume</th><th>Difficulty</th><th>Intent</th><th>Traffic Pot.</th><th>Conversion</th><th /></tr></thead>
                  <tbody>
                    {(marketData.categories[marketActiveCat] || []).map((kw, i) => (
                      <tr key={i}>
                        <td><span className="kw-text">{kw.keyword}</span></td>
                        <td className="muted-cell">{kw.volume.toLocaleString()}</td>
                        <td><div className="diff-bar-wrap"><div className="diff-bar"><div className="diff-fill" style={{ width: `${kw.difficulty}%`, background: diffColor(kw.difficulty) }} /></div><span style={{ color: diffColor(kw.difficulty), fontSize: "0.72rem", fontWeight: 700 }}>{kw.difficulty}</span></div></td>
                        <td><span className="intent-badge" style={{ background: `${INTENT_COLORS[kw.intent] ?? "#888"}18`, color: INTENT_COLORS[kw.intent] ?? "#888", border: `1px solid ${INTENT_COLORS[kw.intent] ?? "#888"}30` }}>{kw.intent}</span></td>
                        <td><div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}><div style={{ display: "flex", gap: "2px" }}>{Array.from({ length: 10 }).map((_, j) => <div key={j} style={{ width: 4, height: 12, borderRadius: 2, background: j < kw.traffic_potential ? "#2563EB" : "var(--color-border)" }} />)}</div><span style={{ fontSize: "0.7rem", color: "#2563EB", fontWeight: 700 }}>{kw.traffic_potential}/10</span></div></td>
                        <td><span style={{ fontSize: "0.68rem", fontWeight: 700, color: kw.conversion_intent === "high" ? "#2563EB" : kw.conversion_intent === "medium" ? "#FFB800" : "var(--color-text-muted)" }}>{kw.conversion_intent}</span></td>
                        <td><button className="mini-add-btn" onClick={() => handleAddKeyword(kw.keyword, kw.volume, kw.difficulty)} disabled={addingKw}>+ Track</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {marketData.top_opportunities.length > 0 && (
                <div className="card" style={{ padding: "1.25rem", marginTop: "1.25rem" }}>
                  <div className="add-kw-title" style={{ marginBottom: "0.75rem" }}>⭐ Top Opportunities</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {marketData.top_opportunities.map((kw) => (
                      <span key={kw} style={{ padding: "0.3rem 0.75rem", background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.3)", color: "#2563EB", borderRadius: "100px", fontSize: "0.78rem", fontWeight: 600 }}>{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: KEYWORD CLUSTERS (Step 5)
      ═══════════════════════════════════ */}
      {activeTab === "clusters" && (
        <div>
          {!clusters ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>🔗</div>
              <h3>Step 5 — Keyword Clustering</h3>
              <p>The AI agent groups your tracked keywords into topic clusters — each with a pillar page, supporting blog posts, service pages, and location pages — to build maximum topical authority.</p>
              <button className="btn btn-primary" onClick={handleGenerateClusters} disabled={clustersLoading}>
                {clustersLoading ? "⏳ Clustering…" : "🔗 Generate Keyword Clusters"}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>{clusters.total_clusters} Topic Clusters</h3>
                  <p style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)", marginTop: "0.2rem" }}>
                    Implementation order: {clusters.implementation_order.join(" → ")}
                  </p>
                </div>
                <button className="btn btn-outline" onClick={handleGenerateClusters} disabled={clustersLoading} style={{ fontSize: "0.78rem" }}>
                  {clustersLoading ? "⏳" : "↻ Regenerate"}
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {clusters.clusters.map((cluster, i) => (
                  <div key={i} className="card" style={{ padding: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", cursor: "pointer" }} onClick={() => setExpandedCluster(expandedCluster === cluster.cluster_name ? null : cluster.cluster_name)}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <h4 style={{ fontWeight: 700, fontSize: "0.95rem" }}>{cluster.cluster_name}</h4>
                          <span style={{ fontSize: "0.68rem", padding: "0.1rem 0.5rem", background: "rgba(37,99,235,0.1)", border: "1px solid rgba(37,99,235,0.2)", color: "#2563EB", borderRadius: "100px" }}>
                            Authority: {cluster.authority_potential}/10
                          </span>
                          <span style={{ fontSize: "0.68rem", color: "var(--color-text-muted)" }}>~{cluster.estimated_traffic.toLocaleString()} mo. traffic</span>
                        </div>
                        <p style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)", marginTop: "0.3rem" }}>{cluster.cluster_topic}</p>
                      </div>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>{expandedCluster === cluster.cluster_name ? "▲" : "▼"}</span>
                    </div>
                    {expandedCluster === cluster.cluster_name && (
                      <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
                        <div style={{ marginBottom: "0.75rem" }}>
                          <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#2563EB", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>📌 Pillar Page</div>
                          <div style={{ padding: "0.75rem", background: "rgba(37,99,235,0.05)", borderRadius: "8px", border: "1px solid rgba(37,99,235,0.15)" }}>
                            <div style={{ fontWeight: 700, fontSize: "0.85rem" }}>{cluster.pillar_page.title}</div>
                            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.4rem", fontSize: "0.72rem", color: "var(--color-text-muted)" }}>
                              <span>🎯 {cluster.pillar_page.target_keyword}</span>
                              <span>📝 {cluster.pillar_page.word_count.toLocaleString()} words</span>
                              <span>📄 {cluster.pillar_page.type}</span>
                            </div>
                          </div>
                        </div>
                        <div className="add-kw-title" style={{ marginBottom: "0.5rem" }}>Supporting Content ({cluster.supporting_content.length} pieces)</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                          {cluster.supporting_content.map((content, j) => (
                            <div key={j} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0.75rem", background: "rgba(15, 23, 42, 0.02)", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                              <div>
                                <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{content.title}</div>
                                <div style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", marginTop: "0.15rem" }}>🎯 {content.keyword}</div>
                              </div>
                              <div style={{ display: "flex", gap: "0.35rem" }}>
                                <span style={{ fontSize: "0.65rem", padding: "0.1rem 0.4rem", background: "rgba(67,56,202,0.1)", color: "#9B6FFF", borderRadius: "100px", border: "1px solid rgba(67,56,202,0.2)" }}>{content.type}</span>
                                <span className="intent-badge" style={{ background: `${INTENT_COLORS[content.intent] ?? "#888"}18`, color: INTENT_COLORS[content.intent] ?? "#888", border: `1px solid ${INTENT_COLORS[content.intent] ?? "#888"}30` }}>{content.intent}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: COMPETITOR ANALYSIS (Step 6)
      ═══════════════════════════════════ */}
      {activeTab === "competitors" && (
        <div>
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.25rem" }}>
            <div className="add-kw-title">Step 6 — Competitor Analysis</div>
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "1rem" }}>
              Analyze top-ranking competitors for any keyword. Discover content gaps, average content length, missing topics, and exact strategies to outrank them in 30, 60, and 90 days.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <input className="kw-input" placeholder="Target keyword (e.g. seo services india)" value={compKeyword} onChange={(e) => setCompKeyword(e.target.value)} />
              <textarea className="kw-input" placeholder="Competitor URLs (optional, one per line or comma-separated)" value={compUrls} onChange={(e) => setCompUrls(e.target.value)} rows={3} style={{ resize: "vertical", fontFamily: "inherit" }} />
              <div>
                <button className="btn btn-primary" onClick={handleCompetitorAnalysis} disabled={compLoading || !compKeyword.trim()}>
                  {compLoading ? "⏳ Analyzing Competitors…" : "🥊 Run Competitor Analysis"}
                </button>
              </div>
            </div>
            {compErr && <div className="seo-error" style={{ marginTop: "1rem" }}>⚠ {compErr}</div>}
          </div>
          {compAnalysis && (
            <div className="card strategy-card">
              <div className="strategy-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(compAnalysis) }} />
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: LOCAL SEO (Step 10)
      ═══════════════════════════════════ */}
      {activeTab === "local-seo" && (
        <div>
          {!localSeoData ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>📍</div>
              <h3>Step 10 — Local SEO Strategy</h3>
              <p>Auto-seeded from your tracked keywords. The agent builds a complete local SEO playbook — city landing pages, Google Business Profile, Indian directories, review templates.</p>
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <div style={{ position: "relative" }}>
                  <input className="kw-input" style={{ minWidth: 220 }} placeholder="Auto-detecting from your keywords…" value={localService} onChange={(e) => setLocalService(e.target.value)} />
                  {keywords.length > 0 && !localSeoLoading && (
                    <span style={{ position: "absolute", right: "0.6rem", top: "50%", transform: "translateY(-50%)", fontSize: "0.65rem", color: "#2563EB", fontWeight: 700, pointerEvents: "none" }}>auto</span>
                  )}
                </div>
                <button className="btn btn-primary" onClick={handleLocalSeo} disabled={localSeoLoading}>
                  {localSeoLoading ? "⏳ Generating…" : "📍 Generate"}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem", gap: "0.75rem" }}>
                <button className="btn btn-outline" onClick={() => setLocalSeoData(null)} style={{ fontSize: "0.78rem" }}>↻ Regenerate</button>
              </div>
              <div className="card strategy-card">
                <div className="strategy-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(localSeoData) }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: OFF-PAGE SEO (Step 13)
      ═══════════════════════════════════ */}
      {activeTab === "offpage" && (
        <div>
          {!offpageData ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>🔗</div>
              <h3>Step 13 — Off-Page SEO Strategy</h3>
              <p>Generate a complete off-page SEO roadmap — backlink acquisition ranked by ROI, guest posting targets, digital PR opportunities, brand mention strategy, and a 90-day link building calendar.</p>
              <button className="btn btn-primary" onClick={handleOffpageStrategy} disabled={offpageLoading}>
                {offpageLoading ? "⏳ Generating…" : "🔗 Generate Off-Page Strategy"}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
                <button className="btn btn-outline" onClick={() => setOffpageData(null)} style={{ fontSize: "0.78rem" }}>↻ Regenerate</button>
              </div>
              <div className="card strategy-card">
                <div className="strategy-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(offpageData) }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          TAB: GROWTH ROADMAP (Step 15)
      ═══════════════════════════════════ */}
      {activeTab === "roadmap" && (
        <div>
          {!roadmapData ? (
            <div className="strategy-empty card">
              <div style={{ fontSize: "3rem" }}>🗺️</div>
              <h3>Step 15 — SEO Growth Roadmap</h3>
              <p>Generate a complete 30/90-day SEO roadmap — built from your actual keyword data, ranking positions, and published content — with traffic goals, ranking targets, and monthly KPIs.</p>
              <button className="btn btn-primary" onClick={handleGrowthRoadmap} disabled={roadmapLoading}>
                {roadmapLoading ? "⏳ Building Roadmap…" : "🗺️ Generate Growth Roadmap"}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Generated {new Date(roadmapData.generated_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                <button className="btn btn-outline" onClick={() => setRoadmapData(null)} style={{ fontSize: "0.78rem" }}>↻ Regenerate</button>
              </div>
              <div className="card strategy-card">
                <div className="strategy-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(roadmapData.roadmap) }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CSS ── */}
      <style>{`
        .seo-hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .seo-error{background:rgba(124,58,237,0.08);border:1px solid rgba(124,58,237,0.3);color:#7C3AED;padding:0.75rem 1rem;border-radius:var(--radius-md);font-size:0.875rem;margin-bottom:1rem}
        .kw-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .kw-stat{padding:1.25rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.25rem}
        .kw-stat__icon{font-size:1.4rem} .kw-stat__val{font-family:var(--font-display);font-size:1.75rem;font-weight:800;line-height:1}
        .kw-stat__lbl{font-size:0.7rem;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:0.06em}
        .seo-tabs{display:flex;gap:0;margin-bottom:1.5rem;border-bottom:1px solid var(--color-border);overflow-x:auto}
        .seo-tab{position:relative;padding:0.65rem 1rem;background:transparent;border:none;border-bottom:2px solid transparent;cursor:pointer;font-size:0.78rem;color:var(--color-text-secondary);transition:all 0.2s;margin-bottom:-1px;white-space:nowrap;flex-shrink:0}
        .seo-tab.active{color:var(--color-mint);border-bottom-color:var(--color-mint);font-weight:700}
        .tab-dot{position:absolute;top:0.5rem;right:0.4rem;width:6px;height:6px;border-radius:50%;background:#2563EB}
        .add-kw-card{padding:1.25rem;margin-bottom:1rem} .add-kw-title{font-size:0.75rem;font-weight:700;color:var(--color-text-secondary);margin-bottom:0.75rem;text-transform:uppercase;letter-spacing:0.06em}
        .add-kw-grid{display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center}
        .kw-input{flex:1;min-width:160px;padding:0.55rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;outline:none}
        .kw-input:focus{border-color:var(--color-mint)}
        .kw-controls{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-top:0.75rem}
        .kw-filter-btns{display:flex;gap:0.4rem}
        .filter-btn{padding:0.35rem 0.875rem;border-radius:100px;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.78rem;transition:all 0.2s}
        .filter-btn.active{background:var(--color-mint);color:#000;border-color:var(--color-mint);font-weight:700}
        .kw-sort-sel{padding:0.35rem 0.6rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-secondary);font-size:0.78rem;outline:none;cursor:pointer}
        .dash-table-wrap{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto}
        .dash-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .dash-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .dash-table td{padding:0.75rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .dash-table tr:last-child td{border-bottom:none} .dash-table tr:hover td{background:rgba(15, 23, 42, 0.015)}
        .kw-text{font-weight:600;font-size:0.85rem} .url-link{color:var(--color-text-muted);font-size:0.75rem;text-decoration:none} .url-link:hover{color:var(--color-mint)}
        .pos-badge{font-family:var(--font-display);font-size:0.9rem;font-weight:700} .change-badge{font-weight:700;font-size:0.8rem}
        .diff-bar-wrap{display:flex;align-items:center;gap:0.4rem} .diff-bar{width:50px;height:5px;background:var(--color-border);border-radius:100px;overflow:hidden} .diff-fill{height:100%;border-radius:100px}
        .kw-status{font-size:0.68rem;padding:0.15rem 0.5rem;border-radius:100px;font-weight:700;text-transform:capitalize}
        .kw-status.tracking{background:rgba(37,99,235,0.1);color:#2563EB} .kw-status.paused{background:rgba(102,102,102,0.1);color:#888}
        .tbl-skel{height:13px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .del-btn{width:24px;height:24px;border-radius:4px;border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-muted);font-size:0.7rem;display:flex;align-items:center;justify-content:center;transition:all 0.15s}
        .del-btn:hover{border-color:#7C3AED;color:#7C3AED;background:rgba(124,58,237,0.08)}
        .empty-cell{text-align:center;padding:4rem;color:var(--color-text-secondary);font-size:0.875rem}
        .muted-cell{color:var(--color-text-muted);font-size:0.8rem}
        .link-btn{background:none;border:none;color:var(--color-mint);cursor:pointer;font-size:inherit;padding:0;text-decoration:underline}
        .intent-badge{font-size:0.65rem;padding:0.15rem 0.5rem;border-radius:100px;font-weight:700;text-transform:capitalize}
        .mini-add-btn{padding:0.3rem 0.75rem;border:1px solid var(--color-mint);border-radius:100px;background:rgba(37,99,235,0.08);color:var(--color-mint);font-size:0.72rem;cursor:pointer;transition:all 0.2s;white-space:nowrap}
        .mini-add-btn:hover{background:rgba(37,99,235,0.18)} .mini-add-btn:disabled{opacity:.4;cursor:not-allowed}
        .strategy-empty{padding:3rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem}
        .strategy-empty h3{font-weight:700;font-size:1.1rem} .strategy-empty p{color:var(--color-text-secondary);max-width:440px;font-size:0.875rem;line-height:1.6}
        .strategy-card{padding:2rem} .strategy-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid var(--color-border);gap:1rem}
        .strategy-head h3{font-weight:700;font-size:1.05rem}
        .strat-badge{font-size:0.7rem;padding:0.15rem 0.6rem;border-radius:100px;font-weight:700;text-transform:capitalize;background:rgba(37,99,235,0.1);color:#2563EB;border:1px solid rgba(37,99,235,0.2)}
        .strat-date{font-size:0.75rem;color:var(--color-text-muted)} .strat-kw-list{display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.75rem}
        .strat-kw-tag{font-size:0.68rem;padding:0.1rem 0.5rem;background:rgba(67,56,202,0.1);border:1px solid rgba(67,56,202,0.2);color:#9B6FFF;border-radius:100px}
        .strategy-body{color:var(--color-text-secondary);line-height:1.8;font-size:0.875rem}
        .strategy-body h1{font-size:1.2rem;font-weight:700;color:var(--color-text-primary);margin:1.5rem 0 0.5rem}
        .strategy-body h2{font-size:1rem;font-weight:700;color:var(--color-text-primary);margin:1.25rem 0 0.5rem;padding-bottom:0.35rem;border-bottom:1px solid var(--color-border)}
        .strategy-body h3{font-size:0.9rem;font-weight:700;color:var(--color-mint);margin:1rem 0 0.4rem}
        .strategy-body strong{color:var(--color-text-primary);font-weight:700}
        .strategy-body ul{padding-left:1.25rem;margin:0.5rem 0} .strategy-body li{margin:0.25rem 0}
        .strategy-body table{width:100%;border-collapse:collapse;margin:1rem 0;font-size:0.8rem}
        .strategy-body td{padding:0.5rem 0.75rem;border:1px solid var(--color-border)}
        .strategy-body hr{border:none;border-top:1px solid var(--color-border);margin:1.5rem 0}
        .strategy-body p{margin:0.5rem 0}
        .audit-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.25rem}
        .audit-card{padding:1.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.5rem}
        .audit-icon{font-size:1.5rem} .audit-score-wrap{position:relative;width:70px;height:70px;display:flex;align-items:center;justify-content:center}
        .audit-ring{width:70px;height:70px;position:absolute} .audit-score{font-family:var(--font-display);font-size:1.3rem;font-weight:800;position:relative;z-index:1}
        .audit-title{font-weight:700;font-size:0.8rem} .audit-items{text-align:left;width:100%}
        .audit-item{font-size:0.72rem;color:var(--color-text-secondary);padding:0.2rem 0;border-bottom:1px solid var(--color-border)} .audit-item:last-child{border:none}
        .audit-issues-row{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem}
        .issue-row{display:flex;align-items:center;gap:0.75rem;padding:0.6rem 0;border-bottom:1px solid var(--color-border);font-size:0.8rem} .issue-row:last-child{border:none}
        .issue-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0} .issue-dot.high{background:#7C3AED} .issue-dot.medium{background:#FFB800} .issue-dot.low{background:#4338CA}
        .issue-text{color:var(--color-text-secondary)}
        .checklist-groups{display:flex;flex-direction:column;gap:1.25rem}
        .checklist-group__title{display:flex;align-items:center;gap:0.5rem;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted);margin-bottom:0.5rem}
        .priority-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0} .priority-dot.high{background:#7C3AED} .priority-dot.medium{background:#FFB800} .priority-dot.low{background:#4338CA}
        .checklist-item{display:flex;align-items:center;gap:0.75rem;padding:0.5rem 0;border-bottom:1px solid var(--color-border);font-size:0.82rem}
        .checklist-item:last-child{border:none} .checklist-item.done{color:var(--color-text-muted)} .checklist-item.done span:last-child{text-decoration:line-through;opacity:.6}
        .check-icon{font-size:0.9rem;color:var(--color-text-muted);flex-shrink:0;width:16px;text-align:center} .checklist-item.done .check-icon{color:#2563EB}
        .progress-ring-sm{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .progress-pct{font-size:0.75rem;font-weight:800;color:var(--color-text-primary);background:var(--color-bg-card);width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}
        /* Plan */
        .plan-summary-row{display:flex;gap:1.25rem;margin-bottom:1.5rem}
        .plan-count-card{padding:1.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.4rem;flex:0 0 160px}
        .plan-calendar{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1rem}
        .plan-card{padding:1.25rem;display:flex;flex-direction:column;gap:0.5rem} .plan-week{font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--color-text-muted);letter-spacing:.06em}
        .plan-title{font-weight:700;font-size:0.875rem;line-height:1.4} .plan-meta-row{display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center}
        .plan-kw-tag{font-size:0.65rem;padding:0.1rem 0.45rem;background:rgba(67,56,202,0.1);border:1px solid rgba(67,56,202,0.2);color:#9B6FFF;border-radius:100px}
        .plan-type{font-size:0.65rem;padding:0.1rem 0.45rem;background:rgba(15, 23, 42, 0.05);border:1px solid var(--color-border);color:var(--color-text-muted);border-radius:100px}
        .plan-priority{font-size:0.65rem;padding:0.1rem 0.45rem;border-radius:100px;font-weight:700;text-transform:capitalize}
        .plan-diff-row{display:flex;align-items:center;gap:0.4rem} .plan-diff-row .diff-bar{flex:1}
        .plan-reason{font-size:0.75rem;color:var(--color-text-secondary);line-height:1.5;margin:0}
        /* Auto-publish */
        .ap-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;align-items:start}
        .ap-input-card{padding:1.75rem} .ap-title{font-size:1.1rem;font-weight:700;margin-bottom:0.5rem}
        .ap-desc{font-size:0.82rem;color:var(--color-text-secondary);line-height:1.6;margin-bottom:1.25rem}
        .ap-field{display:flex;flex-direction:column;gap:0.4rem;margin-bottom:1.25rem}
        .ap-field label{font-size:0.78rem;font-weight:700;color:var(--color-text-secondary)}
        .ap-hint{font-size:0.72rem;color:var(--color-text-muted);margin-top:0.4rem}
        .ap-kw-pills{display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.35rem}
        .ap-pill{padding:0.25rem 0.6rem;border:1px solid var(--color-border);border-radius:100px;background:transparent;color:var(--color-text-secondary);font-size:0.7rem;cursor:pointer;transition:all 0.15s}
        .ap-pill.active,.ap-pill:hover{border-color:var(--color-mint);color:var(--color-mint);background:rgba(37,99,235,0.08)}
        .ap-toggle-row{display:flex;align-items:flex-start;gap:0.75rem;cursor:pointer;padding:0.75rem;border:1px solid var(--color-border);border-radius:var(--radius-md);background:rgba(15, 23, 42, 0.02)}
        .ap-toggle-row input{margin-top:2px;accent-color:var(--color-mint);flex-shrink:0}
        .ap-toggle-row strong{font-size:0.85rem;display:block} .ap-toggle-desc{font-size:0.75rem;color:var(--color-text-muted)}
        .ap-info-note{font-size:0.75rem;color:var(--color-text-muted);padding:0.5rem 0.75rem;background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.2);border-radius:var(--radius-md);margin-top:0.5rem}
        .ap-info-note code{font-size:0.72rem;background:rgba(255,184,0,0.15);padding:0.1em 0.35em;border-radius:3px}
        .ap-progress-wrap{margin-top:1rem}
        .ap-progress-bar{height:6px;background:var(--color-border);border-radius:100px;overflow:hidden;margin-bottom:0.5rem}
        .ap-progress-fill{height:100%;background:linear-gradient(90deg,#4338CA,#2563EB);border-radius:100px;transition:width 0.8s ease}
        .ap-progress-steps{display:flex;justify-content:space-between;padding:0 2px}
        .ap-result-panel{} .ap-empty-panel{padding:2rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem}
        .ap-empty-panel h3{font-weight:700;font-size:1rem}
        .ap-features-list{display:flex;flex-direction:column;gap:0.5rem;text-align:left;width:100%}
        .ap-feature{display:flex;gap:0.75rem;font-size:0.82rem;color:var(--color-text-secondary)}
        .ap-result-card{padding:1.75rem;display:flex;flex-direction:column;gap:0.75rem}
        .ap-result-status{font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
        .ap-result-title{font-size:1rem;font-weight:700;line-height:1.4}
        .ap-result-metrics{display:flex;gap:1rem} .ap-metric{text-align:center;flex:1;background:rgba(15, 23, 42, 0.03);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.75rem}
        .ap-result-note{font-size:0.8rem;color:var(--color-text-secondary)}
        /* On-page */
        .on-page-row{width:100%;text-align:left;padding:0.75rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);cursor:pointer;transition:all 0.15s}
        .on-page-row:hover,.on-page-row.active{border-color:var(--color-mint);background:rgba(37,99,235,0.04)}
        .on-page-title{font-size:0.8rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px;display:block}
        .on-page-score{font-size:1rem;font-weight:800;font-family:var(--font-display);flex-shrink:0}
        .on-issue-row{padding:0.75rem 0;border-bottom:1px solid var(--color-border)} .on-issue-row:last-child{border:none}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        @media(max-width:1100px){.ap-grid{grid-template-columns:1fr}.audit-issues-row{grid-template-columns:1fr}}
        @media(max-width:1000px){.audit-grid{grid-template-columns:1fr 1fr}.kw-stats{grid-template-columns:1fr 1fr}}
        @media(max-width:700px){.plan-summary-row{flex-direction:column}.audit-grid{grid-template-columns:1fr}.kw-stats{grid-template-columns:1fr 1fr}.seo-tab{padding:0.5rem 0.65rem;font-size:0.7rem}}
        /* Agent tabs */
        .agent-empty{padding:3rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem}
        /* Autopilot tab */
        .ap2-master-card{padding:1.75rem 2rem;display:flex;align-items:center;justify-content:space-between;gap:2rem;flex-wrap:wrap}
        .ap2-toggle-info h2{font-size:1.15rem;font-weight:700;margin:0 0 0.4rem}
        .ap2-toggle-info p{font-size:0.82rem;color:var(--color-text-secondary);max-width:480px;line-height:1.6;margin:0}
        .ap2-toggle-row{display:flex;align-items:center;gap:0.75rem;cursor:pointer;flex-shrink:0}
        .ap2-toggle-label{font-size:0.82rem;font-weight:700;min-width:36px}
        .ap2-track{width:52px;height:28px;border-radius:100px;border:2px solid var(--color-border);background:var(--color-border);transition:all 0.25s;position:relative;flex-shrink:0}
        .ap2-track.on{background:#2563EB;border-color:#2563EB;box-shadow:0 0 12px rgba(37,99,235,0.4)}
        .ap2-thumb{width:20px;height:20px;border-radius:50%;background:white;position:absolute;top:2px;left:2px;transition:all 0.25s;box-shadow:0 2px 4px rgba(0,0,0,0.3)}
        .ap2-track.on .ap2-thumb{left:26px}
        .ap2-config-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1.25rem;padding:0 2rem 1.75rem}
        .ap2-field label{font-size:0.7rem;font-weight:700;color:var(--color-text-muted);display:block;margin-bottom:0.5rem;text-transform:uppercase;letter-spacing:.05em}
        .ap2-pills{display:flex;gap:0.4rem;flex-wrap:wrap}
        .ap2-pill{padding:0.3rem 0.7rem;border:1px solid var(--color-border);border-radius:100px;background:transparent;color:var(--color-text-muted);font-size:0.78rem;cursor:pointer;transition:all 0.15s;font-family:inherit}
        .ap2-pill.active{border-color:#2563EB;color:#2563EB;background:rgba(37,99,235,0.08)}
        .ap2-status-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;padding:0 2rem 1.75rem}
        .ap2-stat{background:rgba(15, 23, 42, 0.03);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:1rem 1.25rem;text-align:center}
        .ap2-stat-val{font-size:1.5rem;font-weight:800;font-family:var(--font-display);color:var(--color-mint)}
        .ap2-stat-lbl{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.25rem;text-transform:uppercase;letter-spacing:.04em}
        .ap2-run-card{padding:1.75rem 2rem}
        .ap2-run-card h3{font-size:0.95rem;font-weight:700;margin:0 0 1rem}
        .ap2-phase-pills{display:flex;gap:0.5rem;margin-bottom:1.25rem}
        .ap2-run-row{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
        .ap2-steps{display:flex;flex-direction:column;gap:0.55rem;margin-top:1.5rem}
        .ap2-step{display:flex;align-items:flex-start;gap:0.65rem;font-size:0.82rem;color:var(--color-text-secondary)}
        .ap2-step-icon{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.6rem;flex-shrink:0;font-weight:700}
        .ap2-step-pending{background:rgba(15, 23, 42, 0.06);color:var(--color-text-muted)}
        .ap2-step-success{background:#2563EB;color:#F8F9FA}
        .ap2-step-skipped{background:rgba(255,184,0,0.16);color:#FFB800;border:1px solid rgba(255,184,0,0.35)}
        .ap2-step-failed{background:#7C3AED;color:white}
        .ap2-log-card{padding:0 2rem 1.75rem}
        .ap2-log-card h3{font-size:0.9rem;font-weight:700;margin:0 0 1rem;padding-top:1rem;border-top:1px solid var(--color-border)}
        .ap2-log-table{width:100%;border-collapse:collapse}
        .ap2-log-table th{font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--color-text-muted);text-align:left;padding:0.5rem 0.65rem;border-bottom:1px solid var(--color-border)}
        .ap2-log-table td{font-size:0.78rem;padding:0.55rem 0.65rem;border-bottom:1px solid rgba(15,23,42,0.03);color:var(--color-text-secondary);vertical-align:top}
        .ap2-badge{padding:0.1rem 0.45rem;border-radius:100px;font-size:0.62rem;font-weight:700;text-transform:uppercase;display:inline-block}
        .ap2-success{background:rgba(37,99,235,0.12);color:#2563EB}
        .ap2-skipped{background:rgba(255,184,0,0.12);color:#FFB800}
        .ap2-failed{background:rgba(124,58,237,0.12);color:#7C3AED}
        .ap2-empty-log{padding:2rem;text-align:center;font-size:0.82rem;color:var(--color-text-muted)}
        @media(max-width:900px){.ap2-config-grid,.ap2-status-grid{grid-template-columns:1fr 1fr}.ap2-master-card{flex-direction:column;align-items:flex-start}}
      `}</style>

      {/* ═══════════════════════════════════
          TAB: AUTOPILOT
      ═══════════════════════════════════ */}
      {activeTab === "autopilot" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {/* Master Toggle Card */}
          <div className="card ap2-master-card">
            <div className="ap2-toggle-info">
              <h2>SEO Autopilot {localConfig.enabled ? <span style={{ color: "#2563EB" }}>● Active</span> : <span style={{ color: "var(--color-text-muted)" }}>○ Off</span>}</h2>
              <p>When enabled, the daily run seeds keywords if needed, creates new posts for uncovered targets, refreshes existing URLs when everything is already covered, runs a lightweight on-page QA, and checks ranking alerts from the history you have. The weekly run adds keyword research, audit summaries, off-page ideas, and a 30-day roadmap.</p>
            </div>
            <div className="ap2-toggle-row" onClick={() => setLocalConfig(prev => ({ ...prev, enabled: !prev.enabled }))}>
              <div className={`ap2-track ${localConfig.enabled ? "on" : ""}`}><div className="ap2-thumb" /></div>
              <span className="ap2-toggle-label">{localConfig.enabled ? "ON" : "OFF"}</span>
            </div>
          </div>

          {/* Config Panel */}
          <div className="card">
            <div style={{ padding: "1.5rem 2rem 0", fontWeight: 700, fontSize: "0.9rem" }}>Configuration</div>
            <div className="ap2-config-grid">
              <div className="ap2-field">
                <label>Blogs per day</label>
                <div className="ap2-pills">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} className={`ap2-pill ${(localConfig.blogs_per_day ?? 1) === n ? "active" : ""}`} onClick={() => setLocalConfig(prev => ({ ...prev, blogs_per_day: n }))}>{n}</button>
                  ))}
                </div>
              </div>
              <div className="ap2-field">
                <label>Auto-publish</label>
                <div className="ap2-pills">
                  <button className={`ap2-pill ${localConfig.auto_publish ? "active" : ""}`} onClick={() => setLocalConfig(prev => ({ ...prev, auto_publish: true }))}>Publish immediately</button>
                  <button className={`ap2-pill ${!localConfig.auto_publish ? "active" : ""}`} onClick={() => setLocalConfig(prev => ({ ...prev, auto_publish: false }))}>Save as draft</button>
                </div>
              </div>
              <div className="ap2-field">
                <label>Content tone</label>
                <div className="ap2-pills">
                  {(["professional", "casual", "technical"] as const).map(t => (
                    <button key={t} className={`ap2-pill ${(localConfig.content_tone ?? "professional") === t ? "active" : ""}`} onClick={() => setLocalConfig(prev => ({ ...prev, content_tone: t }))} style={{ textTransform: "capitalize" }}>{t}</button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ padding: "0 2rem 1.75rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <input className="kw-input" placeholder="Seed keyword for seeding and weekly research (optional)" value={localConfig.seed_keyword ?? ""} onChange={e => setLocalConfig(prev => ({ ...prev, seed_keyword: e.target.value || null }))} style={{ maxWidth: 320 }} />
              <button className="btn btn-primary" onClick={handleSaveAutopilotConfig} disabled={autopilotLoading}>
                {autopilotLoading ? "Saving…" : "Save Config"}
              </button>
            </div>
          </div>

          {/* Status Cards */}
          {autopilot && (
            <div className="ap2-status-grid">
              {[
                { label: "Keywords Tracked",     val: autopilot.keywords_tracked ?? 0 },
                { label: "Blogs Auto-Published",  val: autopilot.blogs_auto_published ?? 0 },
                { label: "Last Daily Run",        val: autopilot.last_daily_run  ? safeDate(autopilot.last_daily_run)  : "Never" },
                { label: "Next Scheduled Run",    val: autopilot.next_run_at     ? safeDate(autopilot.next_run_at)     : "—" },
              ].map(s => (
                <div key={s.label} className="ap2-stat">
                  <div className="ap2-stat-val">{s.val}</div>
                  <div className="ap2-stat-lbl">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Run Now Panel */}
          <div className="card ap2-run-card">
            <h3>Run Pipeline Now</h3>
            <div className="ap2-phase-pills">
              {(["daily", "weekly"] as const).map(p => (
                <button key={p} className={`ap2-pill ${autopilotPhase === p ? "active" : ""}`} onClick={() => { setAutopilotPhase(p); setRunSteps([]); setAutopilotErr(""); }} style={{ textTransform: "capitalize" }}>
                  {p === "daily" ? "🌅 Daily" : "📅 Weekly"} Pipeline
                </button>
              ))}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
              {autopilotPhase === "daily"
                ? "Daily: keyword readiness → create new content or refresh matching URLs → lightweight on-page QA → ranking alert check"
                : "Weekly: market keyword research → technical audit summary → off-page strategy → growth roadmap"}
            </div>
            <div className="ap2-run-row">
              <button className="btn btn-primary" onClick={handleRunNow} disabled={autopilotRunning} style={{ minWidth: 130 }}>
                {autopilotRunning ? "Running…" : "▶ Run Now"}
              </button>
              {autopilotRunning && <span style={{ color: "var(--color-text-muted)", fontSize: "0.78rem" }}>Executing on the backend. Step results appear when the pipeline finishes.</span>}
              {autopilotErr && <span style={{ color: "#7C3AED", fontSize: "0.82rem" }}>⚠ {autopilotErr}</span>}
            </div>
            {runSteps.length > 0 && (
              <div className="ap2-steps">
                {runSteps.map((step, i) => (
                  <div key={i} className="ap2-step">
                    <div className={`ap2-step-icon ap2-step-${step.status}`}>
                      {step.status === "success" ? "✓" :
                       step.status === "skipped" ? "–" :
                       step.status === "failed"  ? "✕" :
                       String(i + 1)}
                    </div>
                    <div>
                      <div style={{ color: step.status === "success" ? "#2563EB" : step.status === "failed" ? "#7C3AED" : step.status === "skipped" ? "#FFB800" : "var(--color-text-secondary)" }}>
                        {step.label}
                      </div>
                      {step.details && (
                        <div style={{ color: "var(--color-text-muted)", fontSize: "0.74rem", marginTop: "0.2rem", maxWidth: 720, lineHeight: 1.5 }}>
                          {step.details}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity Log */}
          <div className="card ap2-log-card">
            <h3>Activity Log <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>— last 50 actions</span></h3>
            {autopilotLoading ? (
              <div className="ap2-empty-log">Loading logs…</div>
            ) : autopilotLogs.length === 0 ? (
              <div className="ap2-empty-log">No activity yet. Click &quot;Run Now&quot; or wait for the scheduled run at 6 AM.</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="ap2-log-table">
                  <thead>
                    <tr>
                      <th>Time</th><th>Phase</th><th>Action</th><th>Status</th><th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {autopilotLogs.map(log => (
                      <tr key={log.id}>
                        <td style={{ whiteSpace: "nowrap" }}>{safeDate(log.created_at)}</td>
                        <td><span className={`ap2-badge ${log.phase === "daily" ? "ap2-success" : log.phase === "weekly" ? "ap2-skipped" : "ap2-failed"}`}>{log.phase}</span></td>
                        <td style={{ color: "var(--color-text-primary)", fontWeight: 500 }}>{log.action.replace(/_/g, " ")}</td>
                        <td><span className={`ap2-badge ${log.status === "success" ? "ap2-success" : log.status === "skipped" ? "ap2-skipped" : "ap2-failed"}`}>{log.status}</span></td>
                        <td style={{ maxWidth: 320 }}>{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          TAB: AUTO-FIX ENGINE
      ═══════════════════════════════════════════════════════ */}
      {activeTab === "auto-fix" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text-primary)", margin: 0 }}>SEO Auto-Fix Engine</h3>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem", margin: "4px 0 0" }}>
                AI automatically detects and fixes on-page SEO issues across all blog posts. Technical issues are flagged for review.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button
                className="btn btn-primary"
                onClick={handleRunOnPageFix}
                disabled={fixRunning || autoFixLoading}
                style={{ background: "linear-gradient(135deg,#2563EB,#4338CA)", color: "#F8F9FA", fontSize: "0.8rem", padding: "0.5rem 1rem" }}
              >
                {fixRunning ? "⚙️ Fixing…" : "⚡ Run On-Page Fix"}
              </button>
              <button
                className="btn btn-outline"
                onClick={handleRunTechnicalAudit}
                disabled={techRunning || autoFixLoading}
                style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }}
              >
                {techRunning ? "🔍 Crawling…" : "🔍 Run Technical Audit"}
              </button>
              <button className="btn btn-outline" onClick={fetchAutoFix} disabled={autoFixLoading} style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }}>
                {autoFixLoading ? "…" : "↻ Refresh"}
              </button>
            </div>
          </div>

          {autoFixMsg && (
            <div style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.3)", borderRadius: "8px", padding: "0.75rem 1rem", color: "#2563EB", fontSize: "0.88rem" }}>
              ✓ {autoFixMsg}
            </div>
          )}

          {/* Health Score Widget */}
          {seoHealth && (
            <div className="dash-sidebar-2col" style={{ gap: "1.25rem", alignItems: "start" }}>
              {/* Score circle */}
              <div className="card" style={{ textAlign: "center", padding: "1.5rem" }}>
                <div style={{
                  width: 120, height: 120, borderRadius: "50%", margin: "0 auto 1rem",
                  background: `conic-gradient(${seoHealth.score >= 80 ? "#2563EB" : seoHealth.score >= 60 ? "#FFB800" : "#7C3AED"} ${seoHealth.score * 3.6}deg, rgba(15, 23, 42, 0.06) 0deg)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <div style={{ width: 90, height: 90, borderRadius: "50%", background: "var(--color-bg-card)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--color-text-primary)", lineHeight: 1 }}>{seoHealth.score}</span>
                    <span style={{ fontSize: "0.6rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>/ 100</span>
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--color-text-primary)" }}>SEO Health</div>
                <div style={{ fontSize: "0.75rem", color: seoHealth.score >= 80 ? "#2563EB" : seoHealth.score >= 60 ? "#FFB800" : "#7C3AED", marginTop: 4 }}>
                  {seoHealth.score >= 80 ? "Excellent" : seoHealth.score >= 60 ? "Needs Work" : "Critical"}
                </div>
                <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)", fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span>Auto-fixed (30d)</span><span style={{ color: "#2563EB", fontWeight: 600 }}>{seoHealth.fixes.applied_30d}</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span>Pending fixes</span><span style={{ color: "#FFB800", fontWeight: 600 }}>{seoHealth.fixes.pending}</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Open alerts</span><span style={{ color: seoHealth.alerts.critical > 0 ? "#7C3AED" : "#FFB800", fontWeight: 600 }}>{seoHealth.alerts.open}</span></div>
                </div>
              </div>

              {/* Issues breakdown */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {[
                  { label: "SEO Title", key: "seo_title", issue: seoHealth.issues.missing_title },
                  { label: "Meta Description", key: "meta_desc", issue: seoHealth.issues.missing_description },
                  { label: "Target Keyword", key: "target_keyword", issue: seoHealth.issues.missing_keyword },
                  { label: "Schema Markup", key: "schema_markup", issue: seoHealth.issues.missing_schema },
                ].map(({ label, key, issue }) => {
                  const rate = seoHealth.completion_rates[key as keyof typeof seoHealth.completion_rates] ?? 0;
                  return (
                    <div key={key} className="card" style={{ padding: "0.9rem 1.1rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <span style={{ fontSize: "0.83rem", fontWeight: 600, color: "var(--color-text-primary)" }}>{label}</span>
                        <span style={{ fontSize: "0.75rem", color: issue > 0 ? "#7C3AED" : "#2563EB", fontWeight: 700 }}>
                          {issue > 0 ? `${issue} missing` : "✓ Complete"}
                        </span>
                      </div>
                      <div style={{ background: "rgba(15, 23, 42, 0.06)", borderRadius: 100, height: 6, overflow: "hidden" }}>
                        <div style={{ width: `${rate}%`, height: "100%", background: rate >= 90 ? "#2563EB" : rate >= 60 ? "#FFB800" : "#7C3AED", borderRadius: 100, transition: "width 0.5s" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: "0.7rem", color: "var(--color-text-muted)" }}>
                        <span>{rate}% complete</span>
                        <span>{seoHealth.total_blogs - issue}/{seoHealth.total_blogs} posts</span>
                      </div>
                    </div>
                  );
                })}

                {seoHealth.issues.thin_content > 0 && (
                  <div className="card" style={{ padding: "0.9rem 1.1rem", borderColor: "rgba(255,184,0,0.3)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "0.83rem", fontWeight: 600, color: "var(--color-text-primary)" }}>⚠️ Thin Content</span>
                      <span style={{ fontSize: "0.75rem", color: "#FFB800", fontWeight: 700 }}>{seoHealth.issues.thin_content} posts under 500 words</span>
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", margin: "4px 0 0" }}>
                      Posts under 500 words rarely rank. Expand these with more depth, examples, and FAQs.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {!seoHealth && autoFixLoading && (
            <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)" }}>Loading SEO health data…</div>
          )}

          {/* Sub-tabs: Fixes / Technical */}
          <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
            {(["health", "fixes", "technical"] as const).map(t => (
              <button key={t} onClick={() => setAutoFixTab(t)}
                style={{ padding: "0.4rem 0.9rem", borderRadius: 6, border: "none", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600,
                  background: autoFixTab === t ? "rgba(37,99,235,0.12)" : "transparent",
                  color: autoFixTab === t ? "#2563EB" : "var(--color-text-secondary)",
                  borderBottom: autoFixTab === t ? "2px solid #2563EB" : "2px solid transparent",
                }}>
                {t === "health" ? "📊 Overview" : t === "fixes" ? `🔧 Auto-Fixes (${seoFixes.filter(f => f.status === "applied").length})` : `⚠️ Technical Issues (${techIssues.filter(i => !i.resolved).length})`}
              </button>
            ))}
          </div>

          {/* Fixes log */}
          {autoFixTab === "fixes" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {(["applied", "pending", "all"] as const).map(f => (
                  <button key={f} onClick={() => setFixesFilter(f)}
                    style={{ padding: "0.3rem 0.7rem", borderRadius: 6, border: "1px solid var(--color-border)", cursor: "pointer", fontSize: "0.75rem", fontWeight: 600,
                      background: fixesFilter === f ? "rgba(67,56,202,0.15)" : "transparent",
                      color: fixesFilter === f ? "#4338CA" : "var(--color-text-secondary)",
                    }}>
                    {f === "applied" ? "✅ Applied" : f === "pending" ? "⏳ Pending" : "All"}
                  </button>
                ))}
              </div>

              {seoFixes.filter(f => fixesFilter === "all" ? true : f.status === fixesFilter).length === 0 ? (
                <div className="card" style={{ padding: "1.5rem", textAlign: "center", color: "var(--color-text-muted)", fontSize: "0.88rem" }}>
                  {fixesFilter === "applied" ? "No auto-fixes applied yet. Run the On-Page Fix agent to start." : "No pending fixes."}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {seoFixes.filter(f => fixesFilter === "all" ? true : f.status === fixesFilter).map(fix => (
                    <div key={fix.id} className="card" style={{ padding: "0.9rem 1.1rem", borderLeft: `3px solid ${fix.status === "applied" ? "#2563EB" : fix.status === "pending" ? "#FFB800" : "var(--color-border)"}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#4338CA", background: "rgba(67,56,202,0.1)", padding: "2px 7px", borderRadius: 4 }}>
                              {fix.fix_type.replace(/_/g, " ")}
                            </span>
                            <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>{fix.resource_type} #{fix.resource_id}</span>
                            <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>
                              {fix.applied_at ? new Date(fix.applied_at).toLocaleDateString("en-IN", { dateStyle: "short" }) : safeDate(fix.created_at)}
                            </span>
                          </div>
                          {fix.resource_url && <div style={{ fontSize: "0.72rem", color: "var(--color-text-muted)", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fix.resource_url}</div>}
                          {fix.old_value && (
                            <div style={{ fontSize: "0.78rem", marginBottom: 2 }}>
                              <span style={{ color: "var(--color-text-muted)" }}>Before: </span>
                              <span style={{ color: "#7C3AED", textDecoration: "line-through" }}>{fix.old_value.slice(0, 100)}{fix.old_value.length > 100 ? "…" : ""}</span>
                            </div>
                          )}
                          <div style={{ fontSize: "0.78rem" }}>
                            <span style={{ color: "var(--color-text-muted)" }}>After: </span>
                            <span style={{ color: "#2563EB" }}>{fix.new_value?.slice(0, 120)}{(fix.new_value?.length ?? 0) > 120 ? "…" : ""}</span>
                          </div>
                        </div>
                        <span style={{ fontSize: "0.7rem", fontWeight: 600, color: fix.status === "applied" ? "#2563EB" : "#FFB800", whiteSpace: "nowrap", flexShrink: 0 }}>
                          {fix.status === "applied" ? "✅ Applied" : fix.status === "pending" ? "⏳ Pending" : "Dismissed"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Technical issues */}
          {autoFixTab === "technical" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {techIssues.filter(i => !i.resolved).length === 0 ? (
                <div className="card" style={{ padding: "1.5rem", textAlign: "center", color: "#2563EB", fontSize: "0.88rem" }}>
                  ✅ No open technical SEO issues found. Run Technical Audit to scan for problems.
                </div>
              ) : (
                techIssues.filter(i => !i.resolved).map(issue => (
                  <div key={issue.id} className="card" style={{ padding: "0.9rem 1.1rem", borderLeft: `3px solid ${issue.severity === "critical" ? "#7C3AED" : issue.severity === "high" ? "#FF7A00" : issue.severity === "medium" ? "#FFB800" : "var(--color-border)"}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: 4 }}>
                          <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em",
                            color: issue.severity === "critical" ? "#7C3AED" : issue.severity === "high" ? "#FF7A00" : issue.severity === "medium" ? "#FFB800" : "var(--color-text-muted)",
                            background: issue.severity === "critical" ? "rgba(124,58,237,0.1)" : issue.severity === "high" ? "rgba(255,122,0,0.1)" : "rgba(255,184,0,0.1)",
                            padding: "2px 7px", borderRadius: 4 }}>
                            {issue.severity}
                          </span>
                          <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>{issue.type.replace(/_/g, " ")}</span>
                          <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>{safeDate(issue.created_at)}</span>
                        </div>
                        {issue.page_url && <div style={{ fontSize: "0.72rem", color: "#4338CA", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{issue.page_url}</div>}
                        <p style={{ fontSize: "0.82rem", color: "var(--color-text-secondary)", margin: 0 }}>{issue.message}</p>
                      </div>
                      <button onClick={() => handleResolveTechIssue(issue.id)}
                        style={{ flexShrink: 0, marginLeft: "0.75rem", fontSize: "0.7rem", padding: "0.25rem 0.6rem", border: "1px solid var(--color-border)", borderRadius: 5, background: "transparent", color: "var(--color-text-muted)", cursor: "pointer" }}>
                        Mark fixed
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
