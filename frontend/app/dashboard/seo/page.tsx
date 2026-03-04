"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";

/* ── Types ── */
interface Keyword {
  id: number; keyword: string; target_url: string | null;
  current_position: number | null; previous_position: number | null;
  search_volume: number | null; difficulty: number | null;
  status: string; updated_at: string;
}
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
const diffColor = (d: number | null) => !d ? "var(--color-text-muted)" : d <= 30 ? "#0AFF9D" : d <= 60 ? "#FFB800" : "#FF3CAC";
const posColor  = (p: number | null) => !p ? "var(--color-text-muted)" : p <= 3 ? "#0AFF9D" : p <= 10 ? "#FFB800" : "var(--color-text-secondary)";
const safeDate  = (d: string | null | undefined) => { if (!d) return "—"; const dt = new Date(d); return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString("en-IN", { dateStyle: "medium" }); };

const INTENT_COLORS: Record<string, string> = {
  informational: "#7B2FFF", commercial: "#0AFF9D",
  transactional: "#FF3CAC", navigational: "#FFB800",
};
const PRIORITY_COLORS: Record<string, string> = { high: "#FF3CAC", medium: "#FFB800", low: "#7B2FFF" };

/* ── Markdown renderer ── */
function renderMarkdown(md: string): string {
  return md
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
}

const CHECKLIST = [
  { done: true,  priority: "high",   text: "Enable HTTPS / SSL certificate" },
  { done: true,  priority: "high",   text: "Submit sitemap to Google Search Console" },
  { done: true,  priority: "high",   text: "Configure robots.txt correctly" },
  { done: true,  priority: "medium", text: "Set up canonical tags on all pages" },
  { done: true,  priority: "medium", text: "Add Open Graph meta tags for social sharing" },
  { done: false, priority: "high",   text: "Add schema markup to all blog posts" },
  { done: false, priority: "high",   text: "Register in Google Search Console" },
  { done: false, priority: "medium", text: "Compress all images to WebP format" },
  { done: false, priority: "medium", text: "Implement breadcrumb navigation with schema" },
  { done: false, priority: "medium", text: "Set up Google Analytics 4" },
  { done: false, priority: "low",    text: "Build 10 high-quality backlinks this month" },
  { done: false, priority: "low",    text: "Create topic cluster content around main services" },
];
const doneCount = CHECKLIST.filter((c) => c.done).length;

type Tab = "keywords" | "research" | "content-plan" | "auto-publish" | "strategy" | "on-page" | "audit";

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
  const [globalErr,  setGlobalErr]  = useState("");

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
  const progressPct = Math.round((doneCount / CHECKLIST.length) * 100);

  /* ═══════════════════════════════════
     RENDER
  ═══════════════════════════════════ */
  return (
    <div className="dash-page">

      {/* Header */}
      <div className="seo-hdr">
        <div>
          <h1 className="dash-page__title">SEO Autopilot 🤖</h1>
          <p className="dash-page__subtitle">Keyword research · Content planning · Auto-publish · On-page analysis</p>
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
          { label: "Top 3",        value: kwStats.top3,   color: "#0AFF9D", icon: "🥇" },
          { label: "Top 10",       value: kwStats.top10,  color: "#FFB800", icon: "📈" },
          { label: "Avg Position", value: kwStats.avgPos !== null ? `#${kwStats.avgPos}` : "—", color: "#7B2FFF", icon: "📊" },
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
          { key: "keywords",     label: "🔍 Keywords" },
          { key: "research",     label: "🧪 Research" },
          { key: "content-plan", label: "📅 Content Plan" },
          { key: "auto-publish", label: "🚀 Auto-Publish" },
          { key: "strategy",     label: "📋 AI Strategy" },
          { key: "on-page",      label: "🔧 On-Page SEO" },
          { key: "audit",        label: "✅ Site Health" },
        ] as const).map(({ key, label }) => (
          <button key={key} className={`seo-tab ${activeTab === key ? "active" : ""}`} onClick={() => setActiveTab(key)}>
            {label}
            {key === "strategy" && strategy && <span className="tab-dot" />}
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
                      <td>{change !== null ? <span className="change-badge" style={{ color: change > 0 ? "#0AFF9D" : change < 0 ? "#FF3CAC" : "var(--color-text-muted)" }}>{change > 0 ? `▲ ${change}` : change < 0 ? `▼ ${Math.abs(change)}` : "→"}</span> : "—"}</td>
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
                  <div style={{ fontSize: "3rem", fontWeight: 800, color: "#0AFF9D", fontFamily: "var(--font-display)", lineHeight: 1 }}>{plan.blogs_per_month}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>blogs to publish</div>
                </div>
                <div className="card" style={{ flex: 1, padding: "1.25rem" }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>Why This Number</div>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: "1rem" }}>{plan.reasoning}</p>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text-secondary)", marginBottom: "0.5rem", textTransform: "uppercase" }}>Monthly Goals</div>
                  {plan.monthly_goals?.map((g, i) => <div key={i} style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", padding: "0.25rem 0", borderBottom: "1px solid var(--color-border)", display: "flex", gap: "0.5rem" }}><span style={{ color: "#0AFF9D" }}>→</span>{g}</div>)}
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
                      <span key={step} style={{ color: apProgress >= (i + 1) * 20 ? "#0AFF9D" : "var(--color-text-muted)", fontSize: "0.65rem" }}>{step}</span>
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
                  <div className="ap-result-status" style={{ color: apResult.published ? "#0AFF9D" : "#FFB800" }}>
                    {apResult.published ? "✓ Published Live" : "⏸ Saved for Review"}
                  </div>
                  <h3 className="ap-result-title">{apResult.blog.title}</h3>
                  <div className="ap-result-metrics">
                    {[
                      { label: "Words",      value: apResult.word_count.toLocaleString() },
                      { label: "Read Time",  value: `${apResult.reading_time} min` },
                      { label: "AI Score",   value: `${apResult.ai_tone_score}%`, color: apResult.ai_tone_score <= 5 ? "#0AFF9D" : apResult.ai_tone_score <= 15 ? "#FFB800" : "#FF3CAC" },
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
                    <span className="on-page-score" style={{ color: p.score >= 80 ? "#0AFF9D" : p.score >= 60 ? "#FFB800" : "#FF3CAC" }}>{p.score}</span>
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
                    <div style={{ fontSize: "2.5rem", fontWeight: 800, fontFamily: "var(--font-display)", color: selectedPage.score >= 80 ? "#0AFF9D" : selectedPage.score >= 60 ? "#FFB800" : "#FF3CAC", lineHeight: 1 }}>{selectedPage.score}</div>
                    <div style={{ fontSize: "0.62rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>SEO Score</div>
                  </div>
                </div>

                {selectedPage.issues.length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#0AFF9D", fontSize: "0.875rem" }}>✓ No issues found — this page is well-optimised!</div>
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
          <div className="audit-grid">
            {[
              { title: "Core Web Vitals", score: 95, color: "#0AFF9D", icon: "⚡", items: ["LCP: 1.2s ✓", "FID: 8ms ✓", "CLS: 0.02 ✓", "TTFB: 180ms ✓"] },
              { title: "Mobile Usability", score: 100, color: "#0AFF9D", icon: "📱", items: ["Responsive design ✓", "Touch targets OK ✓", "Font size OK ✓", "No intrusive interstitials ✓"] },
              { title: "Technical SEO",   score: 88,  color: "#FFB800", icon: "🔧", items: ["Sitemap present ✓", "Robots.txt OK ✓", "Schema markup: partial ⚠", "Canonical tags: partial ⚠"] },
              { title: "Page Speed",      score: 92,  color: "#0AFF9D", icon: "🚀", items: ["Images optimized ✓", "CSS/JS minified ✓", "Lazy loading ✓", "HTTP/2 enabled ✓"] },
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
              {[
                { sev: "high",   text: "Schema markup missing on blog posts — impacts rich snippets" },
                { sev: "high",   text: "Not registered in Google Search Console" },
                { sev: "medium", text: "5 images not converted to WebP — affects page speed" },
                { sev: "medium", text: "Breadcrumb navigation not implemented" },
                { sev: "low",    text: "Consider adding FAQ schema to service pages" },
              ].map(({ sev, text }) => (
                <div key={text} className="issue-row">
                  <span className={`issue-dot ${sev}`} />
                  <span className="issue-text">{text}</span>
                </div>
              ))}
            </div>

            {/* Checklist */}
            <div className="card" style={{ flex: 1, padding: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: "0.9rem" }}>SEO Checklist</h4>
                  <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "0.2rem" }}>{doneCount} / {CHECKLIST.length} done</p>
                </div>
                <div className="progress-ring-sm" style={{ background: `conic-gradient(#0AFF9D ${progressPct * 3.6}deg, var(--color-border) 0)` }}>
                  <div className="progress-pct">{progressPct}%</div>
                </div>
              </div>
              <div className="checklist-groups">
                {(["high", "medium", "low"] as const).map((priority) => {
                  const items = CHECKLIST.filter((c) => c.priority === priority);
                  return (
                    <div key={priority} className="checklist-group">
                      <div className="checklist-group__title"><span className={`priority-dot ${priority}`} />{priority.charAt(0).toUpperCase() + priority.slice(1)} Priority</div>
                      {items.map(({ done, text }) => (
                        <div key={text} className={`checklist-item ${done ? "done" : ""}`}>
                          <span className="check-icon">{done ? "✓" : "○"}</span><span>{text}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CSS ── */}
      <style>{`
        .seo-hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .seo-error{background:rgba(255,60,172,0.08);border:1px solid rgba(255,60,172,0.3);color:#FF3CAC;padding:0.75rem 1rem;border-radius:var(--radius-md);font-size:0.875rem;margin-bottom:1rem}
        .kw-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .kw-stat{padding:1.25rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.25rem}
        .kw-stat__icon{font-size:1.4rem} .kw-stat__val{font-family:var(--font-display);font-size:1.75rem;font-weight:800;line-height:1}
        .kw-stat__lbl{font-size:0.7rem;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:0.06em}
        .seo-tabs{display:flex;gap:0;margin-bottom:1.5rem;border-bottom:1px solid var(--color-border);overflow-x:auto}
        .seo-tab{position:relative;padding:0.65rem 1rem;background:transparent;border:none;border-bottom:2px solid transparent;cursor:pointer;font-size:0.78rem;color:var(--color-text-secondary);transition:all 0.2s;margin-bottom:-1px;white-space:nowrap;flex-shrink:0}
        .seo-tab.active{color:var(--color-mint);border-bottom-color:var(--color-mint);font-weight:700}
        .tab-dot{position:absolute;top:0.5rem;right:0.4rem;width:6px;height:6px;border-radius:50%;background:#0AFF9D}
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
        .dash-table tr:last-child td{border-bottom:none} .dash-table tr:hover td{background:rgba(255,255,255,0.015)}
        .kw-text{font-weight:600;font-size:0.85rem} .url-link{color:var(--color-text-muted);font-size:0.75rem;text-decoration:none} .url-link:hover{color:var(--color-mint)}
        .pos-badge{font-family:var(--font-display);font-size:0.9rem;font-weight:700} .change-badge{font-weight:700;font-size:0.8rem}
        .diff-bar-wrap{display:flex;align-items:center;gap:0.4rem} .diff-bar{width:50px;height:5px;background:var(--color-border);border-radius:100px;overflow:hidden} .diff-fill{height:100%;border-radius:100px}
        .kw-status{font-size:0.68rem;padding:0.15rem 0.5rem;border-radius:100px;font-weight:700;text-transform:capitalize}
        .kw-status.tracking{background:rgba(10,255,157,0.1);color:#0AFF9D} .kw-status.paused{background:rgba(102,102,102,0.1);color:#888}
        .tbl-skel{height:13px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .del-btn{width:24px;height:24px;border-radius:4px;border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-muted);font-size:0.7rem;display:flex;align-items:center;justify-content:center;transition:all 0.15s}
        .del-btn:hover{border-color:#FF3CAC;color:#FF3CAC;background:rgba(255,60,172,0.08)}
        .empty-cell{text-align:center;padding:4rem;color:var(--color-text-secondary);font-size:0.875rem}
        .muted-cell{color:var(--color-text-muted);font-size:0.8rem}
        .link-btn{background:none;border:none;color:var(--color-mint);cursor:pointer;font-size:inherit;padding:0;text-decoration:underline}
        .intent-badge{font-size:0.65rem;padding:0.15rem 0.5rem;border-radius:100px;font-weight:700;text-transform:capitalize}
        .mini-add-btn{padding:0.3rem 0.75rem;border:1px solid var(--color-mint);border-radius:100px;background:rgba(10,255,157,0.08);color:var(--color-mint);font-size:0.72rem;cursor:pointer;transition:all 0.2s;white-space:nowrap}
        .mini-add-btn:hover{background:rgba(10,255,157,0.18)} .mini-add-btn:disabled{opacity:.4;cursor:not-allowed}
        .strategy-empty{padding:3rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem}
        .strategy-empty h3{font-weight:700;font-size:1.1rem} .strategy-empty p{color:var(--color-text-secondary);max-width:440px;font-size:0.875rem;line-height:1.6}
        .strategy-card{padding:2rem} .strategy-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid var(--color-border);gap:1rem}
        .strategy-head h3{font-weight:700;font-size:1.05rem}
        .strat-badge{font-size:0.7rem;padding:0.15rem 0.6rem;border-radius:100px;font-weight:700;text-transform:capitalize;background:rgba(10,255,157,0.1);color:#0AFF9D;border:1px solid rgba(10,255,157,0.2)}
        .strat-date{font-size:0.75rem;color:var(--color-text-muted)} .strat-kw-list{display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.75rem}
        .strat-kw-tag{font-size:0.68rem;padding:0.1rem 0.5rem;background:rgba(123,47,255,0.1);border:1px solid rgba(123,47,255,0.2);color:#9B6FFF;border-radius:100px}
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
        .issue-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0} .issue-dot.high{background:#FF3CAC} .issue-dot.medium{background:#FFB800} .issue-dot.low{background:#7B2FFF}
        .issue-text{color:var(--color-text-secondary)}
        .checklist-groups{display:flex;flex-direction:column;gap:1.25rem}
        .checklist-group__title{display:flex;align-items:center;gap:0.5rem;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted);margin-bottom:0.5rem}
        .priority-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0} .priority-dot.high{background:#FF3CAC} .priority-dot.medium{background:#FFB800} .priority-dot.low{background:#7B2FFF}
        .checklist-item{display:flex;align-items:center;gap:0.75rem;padding:0.5rem 0;border-bottom:1px solid var(--color-border);font-size:0.82rem}
        .checklist-item:last-child{border:none} .checklist-item.done{color:var(--color-text-muted)} .checklist-item.done span:last-child{text-decoration:line-through;opacity:.6}
        .check-icon{font-size:0.9rem;color:var(--color-text-muted);flex-shrink:0;width:16px;text-align:center} .checklist-item.done .check-icon{color:#0AFF9D}
        .progress-ring-sm{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .progress-pct{font-size:0.75rem;font-weight:800;color:var(--color-text-primary);background:var(--color-bg-card);width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}
        /* Plan */
        .plan-summary-row{display:flex;gap:1.25rem;margin-bottom:1.5rem}
        .plan-count-card{padding:1.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.4rem;flex:0 0 160px}
        .plan-calendar{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1rem}
        .plan-card{padding:1.25rem;display:flex;flex-direction:column;gap:0.5rem} .plan-week{font-size:0.68rem;font-weight:700;text-transform:uppercase;color:var(--color-text-muted);letter-spacing:.06em}
        .plan-title{font-weight:700;font-size:0.875rem;line-height:1.4} .plan-meta-row{display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center}
        .plan-kw-tag{font-size:0.65rem;padding:0.1rem 0.45rem;background:rgba(123,47,255,0.1);border:1px solid rgba(123,47,255,0.2);color:#9B6FFF;border-radius:100px}
        .plan-type{font-size:0.65rem;padding:0.1rem 0.45rem;background:rgba(255,255,255,0.05);border:1px solid var(--color-border);color:var(--color-text-muted);border-radius:100px}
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
        .ap-pill.active,.ap-pill:hover{border-color:var(--color-mint);color:var(--color-mint);background:rgba(10,255,157,0.08)}
        .ap-toggle-row{display:flex;align-items:flex-start;gap:0.75rem;cursor:pointer;padding:0.75rem;border:1px solid var(--color-border);border-radius:var(--radius-md);background:rgba(255,255,255,0.02)}
        .ap-toggle-row input{margin-top:2px;accent-color:var(--color-mint);flex-shrink:0}
        .ap-toggle-row strong{font-size:0.85rem;display:block} .ap-toggle-desc{font-size:0.75rem;color:var(--color-text-muted)}
        .ap-info-note{font-size:0.75rem;color:var(--color-text-muted);padding:0.5rem 0.75rem;background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.2);border-radius:var(--radius-md);margin-top:0.5rem}
        .ap-info-note code{font-size:0.72rem;background:rgba(255,184,0,0.15);padding:0.1em 0.35em;border-radius:3px}
        .ap-progress-wrap{margin-top:1rem}
        .ap-progress-bar{height:6px;background:var(--color-border);border-radius:100px;overflow:hidden;margin-bottom:0.5rem}
        .ap-progress-fill{height:100%;background:linear-gradient(90deg,#7B2FFF,#0AFF9D);border-radius:100px;transition:width 0.8s ease}
        .ap-progress-steps{display:flex;justify-content:space-between;padding:0 2px}
        .ap-result-panel{} .ap-empty-panel{padding:2rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem}
        .ap-empty-panel h3{font-weight:700;font-size:1rem}
        .ap-features-list{display:flex;flex-direction:column;gap:0.5rem;text-align:left;width:100%}
        .ap-feature{display:flex;gap:0.75rem;font-size:0.82rem;color:var(--color-text-secondary)}
        .ap-result-card{padding:1.75rem;display:flex;flex-direction:column;gap:0.75rem}
        .ap-result-status{font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
        .ap-result-title{font-size:1rem;font-weight:700;line-height:1.4}
        .ap-result-metrics{display:flex;gap:1rem} .ap-metric{text-align:center;flex:1;background:rgba(255,255,255,0.03);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.75rem}
        .ap-result-note{font-size:0.8rem;color:var(--color-text-secondary)}
        /* On-page */
        .on-page-row{width:100%;text-align:left;padding:0.75rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);cursor:pointer;transition:all 0.15s}
        .on-page-row:hover,.on-page-row.active{border-color:var(--color-mint);background:rgba(10,255,157,0.04)}
        .on-page-title{font-size:0.8rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px;display:block}
        .on-page-score{font-size:1rem;font-weight:800;font-family:var(--font-display);flex-shrink:0}
        .on-issue-row{padding:0.75rem 0;border-bottom:1px solid var(--color-border)} .on-issue-row:last-child{border:none}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        @media(max-width:1100px){.ap-grid{grid-template-columns:1fr}.audit-issues-row{grid-template-columns:1fr}}
        @media(max-width:1000px){.audit-grid{grid-template-columns:1fr 1fr}.kw-stats{grid-template-columns:1fr 1fr}}
        @media(max-width:700px){.plan-summary-row{flex-direction:column}.audit-grid{grid-template-columns:1fr}.kw-stats{grid-template-columns:1fr 1fr}.seo-tab{padding:0.5rem 0.65rem;font-size:0.7rem}}
      `}</style>
    </div>
  );
}
