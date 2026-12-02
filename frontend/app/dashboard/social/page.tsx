"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// ─── Platform meta ────────────────────────────────────────────────────────────
const PLATFORMS: { key: string; label: string; color: string; icon: string }[] = [
  { key: "whatsapp",  label: "WhatsApp",   color: "#25D366", icon: "💬" },
  { key: "instagram", label: "Instagram",  color: "#E1306C", icon: "📸" },
  { key: "facebook",  label: "Facebook",   color: "#1877F2", icon: "📘" },
  { key: "linkedin",  label: "LinkedIn",   color: "#0A66C2", icon: "💼" },
  { key: "gmb",       label: "GMB",        color: "#34A853", icon: "📍" },
  { key: "reddit",    label: "Reddit",     color: "#FF4500", icon: "🤖" },
  { key: "youtube", label: "YouTube Shorts", color: "#FF0000", icon: "▶" },
  { key: "threads", label: "Threads", color: "#111827", icon: "@" },
  { key: "twitter",   label: "Twitter / X", color: "#000000", icon: "𝕏" },
];

// ─── Types ────────────────────────────────────────────────────────────────────
interface GeneratedVariation {
  platform: string;
  variation: number;
  campaign_id: string;
  hook: string;
  content: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
  media_prompt: string;
  best_time: string;
}

interface SocialPost {
  id: number;
  campaign_id: string | null;
  topic: string;
  niche: string | null;
  audience: string | null;
  platform: string;
  variation: number;
  content: string;
  hashtags: string[] | null;
  keywords: string[] | null;
  cta: string | null;
  hook: string | null;
  media_prompt: string | null;
  media_url: string | null;
  status: string;
  scheduled_at: string | null;
  posted_at: string | null;
  best_time_suggestion: string | null;
  impressions: number; likes: number; comments: number; shares: number; clicks: number;
  engagement_rate: number;
  created_at: string;
}

interface Stats {
  total: number;
  by_status: Record<string, number>;
  by_platform: Record<string, number>;
  top_performing: { id: number; platform: string; topic: string; engagement_rate: number; likes: number; impressions: number }[];
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function SocialMediaAiPage() {
  const { token } = useAuth() as { token: string };
  const [tab, setTab] = useState<"generate" | "library" | "schedule" | "engage" | "trends" | "agent_drafts">("generate");

  // Generation form state
  const [topic, setTopic] = useState("");
  const [niche, setNiche] = useState("Digital Marketing");
  const [audience, setAudience] = useState("Indian SMBs and startups");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["instagram", "linkedin", "twitter", "whatsapp"]);
  const [variations, setVariations] = useState(3);
  const [tone, setTone] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<Record<string, GeneratedVariation[]>>({});
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Library state
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [filterPlatform, setFilterPlatform] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  // Trends state
  const [trendsNiche, setTrendsNiche] = useState("Digital Marketing");
  const [trends, setTrends] = useState<string[]>([]);
  const [trendsLoading, setTrendsLoading] = useState(false);

  // Agent Drafts state
  type AgentDraft = { id: number; title: string; slug: string; featured_image: string | null; published_at: string | null; target_keyword: string | null; drafts: Record<string, unknown>; generated_at: string | null };
  const [agentDrafts, setAgentDrafts] = useState<AgentDraft[]>([]);
  const [draftsLoading, setDraftsLoading] = useState(false);
  const [draftsToast, setDraftsToast] = useState<string | null>(null);
  const [expandedDraft, setExpandedDraft] = useState<number | null>(null);

  // Reply state
  const [replyPlatform, setReplyPlatform] = useState("instagram");
  const [replyMessage, setReplyMessage] = useState("");
  const [replyIntent, setReplyIntent] = useState("engage");
  const [replyTone, setReplyTone] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);

  // Stats state
  const [stats, setStats] = useState<Stats | null>(null);

  // Schedule modal
  const [scheduleFor, setScheduleFor] = useState<SocialPost | null>(null);
  const [scheduleDate, setScheduleDate] = useState("");

  const togglePlatform = (key: string) => {
    setSelectedPlatforms(prev => prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key]);
  };

  // ─── API calls ──────────────────────────────────────────────────────────────
  const generate = async () => {
    if (!topic.trim()) { setError("Please enter a topic"); return; }
    if (selectedPlatforms.length === 0) { setError("Select at least one platform"); return; }
    setError(null);
    setGenerating(true);
    setGenerated({});
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/social/generate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          topic, niche, audience,
          platforms: selectedPlatforms,
          variations,
          tone: tone.trim() || undefined,
          save: true,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setGenerated(data.platforms || {});
      setCampaignId(data.campaign_id || null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const loadPosts = useCallback(async () => {
    if (!token) return;
    setPostsLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (filterPlatform) params.set("platform", filterPlatform);
      if (filterStatus) params.set("status", filterStatus);
      const res = await fetch(`${BACKEND}/api/dashboard/social/posts?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.data || data || []);
      }
    } finally {
      setPostsLoading(false);
    }
  }, [token, filterPlatform, filterStatus]);

  const loadStats = useCallback(async () => {
    if (!token) return;
    const res = await fetch(`${BACKEND}/api/dashboard/social/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setStats(await res.json());
  }, [token]);

  const loadTrends = async () => {
    if (!trendsNiche.trim()) return;
    setTrendsLoading(true);
    try {
      const params = new URLSearchParams({ niche: trendsNiche, count: "10" });
      const res = await fetch(`${BACKEND}/api/dashboard/social/trends?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTrends(data.topics || []);
      }
    } finally {
      setTrendsLoading(false);
    }
  };

  const generateReply = async () => {
    if (!replyMessage.trim()) return;
    setReplyLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/social/reply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ platform: replyPlatform, message: replyMessage, intent: replyIntent, tone: replyTone.trim() || undefined }),
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedReply(data.reply || "");
      }
    } finally {
      setReplyLoading(false);
    }
  };

  const deletePost = async (id: number) => {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`${BACKEND}/api/dashboard/social/posts/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      // This page surfaces problems via setError, not a toast.
      setError("Couldn't delete that post - please try again");
      loadPosts();
      return;
    }
    loadPosts();
  };

  const schedulePost = async () => {
    if (!scheduleFor || !scheduleDate) return;
    const res = await fetch(`${BACKEND}/api/dashboard/social/posts/${scheduleFor.id}/schedule`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ scheduled_at: scheduleDate }),
    });
    if (!res.ok) { setError("Couldn't schedule that post - please try again"); return; }
    setScheduleFor(null);
    setScheduleDate("");
    loadPosts();
  };

  const markPosted = async (id: number) => {
    const res = await fetch(`${BACKEND}/api/dashboard/social/posts/${id}/mark-posted`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) { setError("Couldn't mark that post as posted"); return; }
    loadPosts();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Load library + stats when their tabs open
  useEffect(() => { if (tab === "library" || tab === "schedule") loadPosts(); }, [tab, loadPosts]);
  useEffect(() => { if (tab === "library") loadStats(); }, [tab, loadStats]);

  // Load agent-generated drafts when their tab opens
  useEffect(() => {
    if (tab !== "agent_drafts") return;
    setDraftsLoading(true);
    fetch(`${BACKEND}/api/dashboard/agents/social-drafts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.ok ? r.json() : { data: [] })
      .then(j => setAgentDrafts(j.data || []))
      .catch(() => setAgentDrafts([]))
      .finally(() => setDraftsLoading(false));
  }, [tab, token]); // eslint-disable-line

  const approveDraft = async (blogId: number) => {
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/agents/social-drafts/${blogId}/approve`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (res.ok) {
        setAgentDrafts(prev => prev.filter(d => d.id !== blogId));
        setDraftsToast("Approved! Drafts ready to post.");
        setTimeout(() => setDraftsToast(null), 3000);
      }
    } catch { /* silent */ }
  };

  const dismissDraft = async (blogId: number) => {
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/agents/social-drafts/${blogId}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAgentDrafts(prev => prev.filter(d => d.id !== blogId));
        setDraftsToast("Dismissed.");
        setTimeout(() => setDraftsToast(null), 2000);
      }
    } catch { /* silent */ }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: "1.5rem", maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: ".25rem", display: "flex", alignItems: "center", gap: ".75rem" }}>
          <span style={{ background: "linear-gradient(135deg, #2563EB, #4338CA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Social Media AI Manager
          </span>
        </h1>
        <p style={{ color: "var(--color-text-muted, #888)", fontSize: ".9rem" }}>
          Draft platform-specific content for 9 platforms. Compare variations, plan posts and review recorded engagement.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: ".5rem", borderBottom: "1px solid var(--color-border, #2a2a3e)", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {[
          { key: "generate",     label: "✨ Generate" },
          { key: "library",      label: "📚 Library" },
          { key: "schedule",     label: "📅 Schedule" },
          { key: "engage",       label: "💬 Engage" },
          { key: "trends",       label: "Topic Ideas" },
          { key: "agent_drafts", label: `🤖 Agent Drafts${agentDrafts.length > 0 && tab !== "agent_drafts" ? ` (${agentDrafts.length})` : ""}` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            style={{
              padding: ".75rem 1.25rem",
              background: "none",
              border: "none",
              borderBottom: tab === t.key ? "2px solid #2563EB" : "2px solid transparent",
              color: tab === t.key ? "#2563EB" : "var(--color-text-secondary, #aaa)",
              fontSize: ".9rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all .2s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── GENERATE TAB ───────────────────────────────────────────────── */}
      {tab === "generate" && (
        <div className="dash-compose-2col" style={{ gap: "1.5rem" }}>
          {/* Form panel */}
          <div className="card" style={{ padding: "1.5rem", height: "fit-content", position: "sticky", top: "1rem" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>Campaign Setup</h3>

            <label style={labelStyle}>Topic / Headline *</label>
            <input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. How Indian D2C brands can reduce CAC by 40%"
              style={inputStyle}
            />

            <label style={labelStyle}>Niche</label>
            <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="Digital Marketing" style={inputStyle} />

            <label style={labelStyle}>Target Audience</label>
            <input value={audience} onChange={e => setAudience(e.target.value)} placeholder="Indian SMBs and startups" style={inputStyle} />

            <label style={labelStyle}>Tone Override <span style={{ fontWeight: 400, opacity: .6 }}>(optional)</span></label>
            <select value={tone} onChange={e => setTone(e.target.value)} style={inputStyle}>
              <option value="">Platform default</option>
              <option value="professional">Professional</option>
              <option value="casual">Casual / Friendly</option>
              <option value="humorous">Humorous</option>
              <option value="inspirational">Inspirational</option>
              <option value="urgent">Urgent / FOMO</option>
              <option value="educational">Educational</option>
              <option value="storytelling">Storytelling</option>
            </select>

            <label style={labelStyle}>Variations (A/B testing)</label>
            <select value={variations} onChange={e => setVariations(parseInt(e.target.value))} style={inputStyle}>
              <option value={1}>1 variation</option>
              <option value={2}>2 variations</option>
              <option value={3}>3 variations (recommended)</option>
            </select>

            <label style={labelStyle}>Platforms</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: ".4rem", marginBottom: "1rem" }}>
              {PLATFORMS.map(p => {
                const active = selectedPlatforms.includes(p.key);
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => togglePlatform(p.key)}
                    style={{
                      padding: ".55rem .65rem",
                      background: active ? `${p.color}20` : "var(--color-bg-card, #F1F5F9)",
                      border: `1px solid ${active ? p.color : "var(--color-border, #2a2a3e)"}`,
                      borderRadius: 8,
                      color: active ? p.color : "var(--color-text-secondary, #aaa)",
                      fontSize: ".78rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: ".4rem",
                      transition: "all .2s",
                    }}
                  >
                    <span>{p.icon}</span>
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div style={{ padding: ".75rem", background: "rgba(124,58,237,.1)", border: "1px solid rgba(124,58,237,.4)", borderRadius: 8, color: "#7C3AED", fontSize: ".8rem", marginBottom: "1rem" }}>
                {error}
              </div>
            )}

            <button
              onClick={generate}
              disabled={generating || !topic.trim()}
              style={{
                width: "100%",
                padding: ".875rem",
                background: generating ? "#444" : "linear-gradient(135deg, #2563EB, #4338CA)",
                border: "none",
                borderRadius: 8,
                color: "#000",
                fontSize: ".95rem",
                fontWeight: 700,
                cursor: generating ? "not-allowed" : "pointer",
                opacity: !topic.trim() ? 0.5 : 1,
              }}
            >
              {generating ? "Generating..." : `🚀 Generate (${selectedPlatforms.length} platforms × ${variations})`}
            </button>

            {campaignId && (
              <p style={{ marginTop: "1rem", fontSize: ".75rem", color: "var(--color-text-muted, #888)" }}>
                Campaign saved. Switch to <strong>Library</strong> tab to manage.
              </p>
            )}
          </div>

          {/* Results column */}
          <div>
            {Object.keys(generated).length === 0 && !generating && (
              <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted, #888)" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✨</div>
                <h3 style={{ fontSize: "1.1rem", marginBottom: ".5rem" }}>Ready to generate</h3>
                <p style={{ fontSize: ".85rem" }}>Enter a topic, pick your platforms, and let AI craft platform-optimized content with hooks, hashtags, and CTAs.</p>
              </div>
            )}

            {generating && (
              <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
                <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⏳</div>
                <p>Crafting {selectedPlatforms.length} platforms × {variations} variations...</p>
                <p style={{ fontSize: ".75rem", color: "var(--color-text-muted, #888)", marginTop: ".5rem" }}>This may take 30-60 seconds.</p>
              </div>
            )}

            {Object.entries(generated).map(([platform, vars]) => {
              const meta = PLATFORMS.find(p => p.key === platform);
              if (!meta) return null;
              return (
                <div key={platform} style={{ marginBottom: "1.5rem" }}>
                  <h3 style={{ display: "flex", alignItems: "center", gap: ".5rem", fontSize: "1rem", fontWeight: 700, marginBottom: ".75rem", color: meta.color }}>
                    <span>{meta.icon}</span> {meta.label}
                    <span style={{ fontSize: ".7rem", color: "var(--color-text-muted, #888)", fontWeight: 400 }}>({vars.length} variations)</span>
                  </h3>
                  <div style={{ display: "grid", gap: "1rem" }}>
                    {vars.map((v, i) => <VariationCard key={i} platform={platform} platformColor={meta.color} variation={v} onCopy={copyToClipboard} />)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── LIBRARY TAB ────────────────────────────────────────────────── */}
      {tab === "library" && (
        <div>
          {/* Stats row */}
          {stats && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
              <StatCard label="Total Posts" value={stats.total} color="#2563EB" />
              <StatCard label="Drafts" value={stats.by_status.draft || 0} color="#888" />
              <StatCard label="Scheduled" value={stats.by_status.scheduled || 0} color="#4338CA" />
              <StatCard label="Posted" value={stats.by_status.posted || 0} color="#FFB800" />
            </div>
          )}

          {/* Filters */}
          <div style={{ display: "flex", gap: ".75rem", marginBottom: "1rem", flexWrap: "wrap" }}>
            <select value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)} style={{ ...inputStyle, width: "auto", marginBottom: 0 }}>
              <option value="">All platforms</option>
              {PLATFORMS.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: "auto", marginBottom: 0 }}>
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="posted">Posted</option>
              <option value="failed">Failed</option>
            </select>
            <button onClick={loadPosts} style={{ ...buttonStyle, width: "auto", padding: ".5rem 1rem" }}>Refresh</button>
          </div>

          {postsLoading && <p>Loading...</p>}
          {!postsLoading && posts.length === 0 && (
            <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted, #888)" }}>
              No posts yet. Generate some content from the <strong>Generate</strong> tab.
            </div>
          )}

          <div style={{ display: "grid", gap: "1rem" }}>
            {posts.map(p => <PostCard key={p.id} post={p} onDelete={deletePost} onSchedule={(post) => { setScheduleFor(post); setScheduleDate(post.scheduled_at?.slice(0, 16) || ""); }} onMarkPosted={markPosted} onCopy={copyToClipboard} />)}
          </div>
        </div>
      )}

      {/* ─── SCHEDULE TAB ───────────────────────────────────────────────── */}
      {tab === "schedule" && (
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>📅 Scheduled Posts</h3>
          {posts.filter(p => p.status === "scheduled").length === 0 && (
            <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted, #888)" }}>
              No scheduled posts. Schedule a post from the Library tab.
            </div>
          )}
          <div style={{ display: "grid", gap: "1rem" }}>
            {posts.filter(p => p.status === "scheduled").map(p => (
              <PostCard key={p.id} post={p} onDelete={deletePost} onSchedule={(post) => { setScheduleFor(post); setScheduleDate(post.scheduled_at?.slice(0, 16) || ""); }} onMarkPosted={markPosted} onCopy={copyToClipboard} />
            ))}
          </div>
        </div>
      )}

      {/* ─── ENGAGE TAB ─────────────────────────────────────────────────── */}
      {tab === "engage" && (
        <div className="card" style={{ padding: "1.5rem", maxWidth: 720 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>💬 AI Reply Generator</h3>
          <p style={{ fontSize: ".85rem", color: "var(--color-text-muted, #888)", marginBottom: "1.25rem" }}>
            Paste a comment or DM. AI will craft a platform-appropriate reply.
          </p>

          <label style={labelStyle}>Platform</label>
          <select value={replyPlatform} onChange={e => setReplyPlatform(e.target.value)} style={inputStyle}>
            {PLATFORMS.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>

          <label style={labelStyle}>Original message</label>
          <textarea value={replyMessage} onChange={e => setReplyMessage(e.target.value)} rows={4} placeholder="Paste the comment or DM here..." style={{ ...inputStyle, minHeight: 100 }} />

          <label style={labelStyle}>Intent</label>
          <select value={replyIntent} onChange={e => setReplyIntent(e.target.value)} style={inputStyle}>
            <option value="engage">Engage / Continue conversation</option>
            <option value="convert">Convert to lead</option>
            <option value="acknowledge">Acknowledge / Thank</option>
            <option value="redirect">Redirect to another resource</option>
          </select>

          <label style={labelStyle}>Tone <span style={{ fontWeight: 400, opacity: .6 }}>(optional)</span></label>
          <select value={replyTone} onChange={e => setReplyTone(e.target.value)} style={inputStyle}>
            <option value="">Platform default</option>
            <option value="professional">Professional</option>
            <option value="casual">Casual / Friendly</option>
            <option value="empathetic">Empathetic</option>
            <option value="humorous">Humorous / Light</option>
            <option value="urgent">Urgent / Direct</option>
          </select>

          <button onClick={generateReply} disabled={replyLoading || !replyMessage.trim()} style={{ ...buttonStyle, marginTop: ".75rem" }}>
            {replyLoading ? "Generating..." : "✨ Generate Reply"}
          </button>

          {generatedReply && (
            <div style={{ marginTop: "1.25rem", padding: "1rem", background: "rgba(37,99,235,0.06)", border: "1px solid rgba(37,99,235,0.3)", borderRadius: 8 }}>
              <p style={{ fontSize: ".75rem", color: "#2563EB", fontWeight: 700, marginBottom: ".5rem" }}>SUGGESTED REPLY</p>
              <p style={{ fontSize: ".9rem", lineHeight: 1.6, marginBottom: ".75rem" }}>{generatedReply}</p>
              <button onClick={() => copyToClipboard(generatedReply)} style={{ ...buttonStyle, width: "auto", padding: ".4rem .8rem", fontSize: ".8rem", background: "transparent", border: "1px solid #2563EB", color: "#2563EB" }}>
                📋 Copy
              </button>
            </div>
          )}
        </div>
      )}

      {/* ─── TRENDS TAB ─────────────────────────────────────────────────── */}
      {tab === "trends" && (
        <div className="card" style={{ padding: "1.5rem", maxWidth: 720 }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Topic Ideas</h3>
          <p style={{ fontSize: ".85rem", color: "var(--color-text-muted, #888)", marginBottom: "1.25rem" }}>
            Explore AI-generated ideas for your niche. These are suggestions, not verified live trends.
          </p>

          <label style={labelStyle}>Niche / Industry</label>
          <div style={{ display: "flex", gap: ".5rem" }}>
            <input value={trendsNiche} onChange={e => setTrendsNiche(e.target.value)} placeholder="e.g. SaaS, D2C, real estate, fintech" style={{ ...inputStyle, flex: 1, marginBottom: 0 }} />
            <button onClick={loadTrends} disabled={trendsLoading} style={{ ...buttonStyle, width: "auto", padding: ".75rem 1.5rem" }}>
              {trendsLoading ? "..." : "Get Ideas"}
            </button>
          </div>

          {trends.length > 0 && (
            <div style={{ marginTop: "1.5rem", display: "grid", gap: ".5rem" }}>
              {trends.map((t, i) => (
                <button
                  key={i}
                  onClick={() => { setTopic(t); setTab("generate"); }}
                  style={{
                    padding: ".875rem 1rem",
                    background: "var(--color-bg-card, #F1F5F9)",
                    border: "1px solid var(--color-border, #2a2a3e)",
                    borderRadius: 8,
                    color: "var(--color-text-primary, #fff)",
                    fontSize: ".88rem",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all .2s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#2563EB"; e.currentTarget.style.background = "rgba(37,99,235,0.05)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--color-border, #2a2a3e)"; e.currentTarget.style.background = "var(--color-bg-card, #F1F5F9)"; }}
                >
                  <span style={{ color: "#2563EB", fontWeight: 700, marginRight: ".5rem" }}>{i + 1}.</span>
                  {t}
                  <span style={{ float: "right", fontSize: ".7rem", color: "var(--color-text-muted, #888)" }}>→ Generate</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── AGENT DRAFTS TAB ───────────────────────────────────────────── */}
      {tab === "agent_drafts" && (
        <div>
          {draftsToast && (
            <div style={{ position: "fixed", bottom: "1.5rem", right: "1.5rem", background: "rgba(37,99,235,0.15)", border: "1px solid rgba(37,99,235,0.4)", borderRadius: 10, padding: ".75rem 1.25rem", fontSize: ".82rem", fontWeight: 600, color: "#2563EB", zIndex: 1000 }}>
              {draftsToast}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: ".5rem" }}>
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: "0 0 .3rem" }}>🤖 AI-Generated Social Drafts</h3>
              <p style={{ fontSize: ".82rem", color: "var(--color-text-muted, #888)", margin: 0 }}>
                Auto-generated by <strong>SocialAutoPublishAgent</strong> for newly published blogs. Review, edit and approve.
              </p>
            </div>
            <button onClick={() => { setDraftsLoading(true); fetch(`${BACKEND}/api/dashboard/agents/social-drafts`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(j => setAgentDrafts(j.data || [])).finally(() => setDraftsLoading(false)); }} style={{ background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", borderRadius: 8, padding: ".5rem 1rem", color: "var(--color-text-secondary, #aaa)", fontSize: ".8rem", cursor: "pointer" }}>
              ↻ Refresh
            </button>
          </div>

          {draftsLoading ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-muted, #888)" }}>Loading drafts…</div>
          ) : agentDrafts.length === 0 ? (
            <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: ".75rem" }}>🤖</div>
              <p style={{ color: "var(--color-text-muted, #888)", fontSize: ".88rem", marginBottom: ".5rem" }}>No pending social drafts.</p>
              <p style={{ color: "var(--color-text-muted, #888)", fontSize: ".78rem" }}>
                <strong>SocialAutoPublishAgent</strong> generates copy for every new published blog. Check back after publishing.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {agentDrafts.map(draft => {
                const isExpanded = expandedDraft === draft.id;
                const draftsObj = draft.drafts as Record<string, unknown>;
                return (
                  <div key={draft.id} className="card" style={{ padding: "1.25rem", border: "1px solid rgba(67,56,202,0.3)" }}>
                    {/* Header */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: ".875rem" }}>
                      <div style={{ display: "flex", gap: ".875rem", alignItems: "flex-start", flex: 1, minWidth: 0 }}>
                        {draft.featured_image && (
                          <img src={draft.featured_image} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 8, flexShrink: 0 }} />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: ".9rem", fontWeight: 700, color: "var(--color-text-primary, #fff)", marginBottom: ".2rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {draft.title}
                          </div>
                          <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", alignItems: "center" }}>
                            {draft.target_keyword && <span style={{ fontSize: ".65rem", background: "rgba(37,99,235,0.1)", color: "#2563EB", padding: "1px 8px", borderRadius: 100 }}>{draft.target_keyword}</span>}
                            {draft.generated_at && <span style={{ fontSize: ".65rem", color: "var(--color-text-muted, #888)" }}>Generated {new Date(draft.generated_at).toLocaleDateString()}</span>}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: ".5rem", flexShrink: 0 }}>
                        <button onClick={() => approveDraft(draft.id)} style={{ padding: ".4rem 1rem", background: "rgba(37,99,235,0.15)", border: "1px solid rgba(37,99,235,0.4)", borderRadius: 7, color: "#2563EB", fontSize: ".78rem", fontWeight: 700, cursor: "pointer" }}>
                          ✓ Approve
                        </button>
                        <button onClick={() => setExpandedDraft(isExpanded ? null : draft.id)} style={{ padding: ".4rem .75rem", background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", borderRadius: 7, color: "var(--color-text-secondary, #aaa)", fontSize: ".78rem", cursor: "pointer" }}>
                          {isExpanded ? "▲ Hide" : "▼ View"}
                        </button>
                        <button onClick={() => dismissDraft(draft.id)} style={{ padding: ".4rem .75rem", background: "transparent", border: "none", borderRadius: 7, color: "var(--color-text-muted, #888)", fontSize: ".75rem", cursor: "pointer" }} title="Dismiss">
                          ✕
                        </button>
                      </div>
                    </div>

                    {/* Platform preview pills */}
                    <div style={{ display: "flex", gap: ".4rem", flexWrap: "wrap", marginBottom: isExpanded ? "1rem" : 0 }}>
                      {Object.keys(draftsObj).filter(k => k !== "raw").map(platform => (
                        <span key={platform} style={{ fontSize: ".65rem", fontWeight: 700, padding: "2px 10px", borderRadius: 100, background: platform === "linkedin" ? "rgba(10,102,194,0.15)" : platform === "twitter" ? "rgba(0,0,0,0.2)" : "rgba(225,48,108,0.15)", color: platform === "linkedin" ? "#0A66C2" : platform === "twitter" ? "#aaa" : "#E1306C", textTransform: "capitalize" }}>
                          {platform === "twitter" ? "𝕏 Twitter" : platform === "linkedin" ? "💼 LinkedIn" : "📸 Instagram"}
                        </span>
                      ))}
                    </div>

                    {/* Expanded draft content */}
                    {isExpanded && (
                      <div style={{ display: "flex", flexDirection: "column", gap: ".875rem" }}>
                        {Object.entries(draftsObj).filter(([k]) => k !== "raw").map(([platform, copy]) => (
                          <div key={platform} style={{ background: "rgba(15, 23, 42, 0.03)", border: "1px solid var(--color-border, #2a2a3e)", borderRadius: 10, padding: "1rem" }}>
                            <div style={{ fontSize: ".7rem", fontWeight: 700, color: "var(--color-text-muted, #888)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: ".625rem" }}>
                              {platform}
                            </div>
                            {Array.isArray(copy) ? (
                              // Twitter thread
                              <ol style={{ margin: 0, paddingLeft: "1.2rem" }}>
                                {(copy as string[]).map((tweet, i) => (
                                  <li key={i} style={{ fontSize: ".82rem", color: "var(--color-text-secondary, #ccc)", lineHeight: 1.6, marginBottom: ".5rem" }}>{tweet}</li>
                                ))}
                              </ol>
                            ) : (
                              <p style={{ fontSize: ".82rem", color: "var(--color-text-secondary, #ccc)", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>{String(copy)}</p>
                            )}
                          </div>
                        ))}
                        <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end" }}>
                          <button onClick={() => approveDraft(draft.id)} style={{ padding: ".5rem 1.5rem", background: "linear-gradient(135deg, #4338CA, #2563EB)", border: "none", borderRadius: 8, color: "#fff", fontSize: ".85rem", fontWeight: 700, cursor: "pointer" }}>
                            ✓ Approve All Drafts
                          </button>
                          <button onClick={() => dismissDraft(draft.id)} style={{ padding: ".5rem 1rem", background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", borderRadius: 8, color: "var(--color-text-muted, #888)", fontSize: ".82rem", cursor: "pointer" }}>
                            Dismiss
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── SCHEDULE MODAL ─────────────────────────────────────────────── */}
      {scheduleFor && (
        <div onClick={() => setScheduleFor(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div onClick={e => e.stopPropagation()} className="card" style={{ padding: "1.5rem", maxWidth: 480, width: "90%" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: ".5rem" }}>Schedule Post</h3>
            <p style={{ fontSize: ".8rem", color: "var(--color-text-muted, #888)", marginBottom: "1rem" }}>
              {scheduleFor.platform} · {scheduleFor.topic.slice(0, 80)}
            </p>
            {scheduleFor.best_time_suggestion && (
              <p style={{ fontSize: ".8rem", color: "#2563EB", marginBottom: ".75rem" }}>
                💡 Recommended: {scheduleFor.best_time_suggestion}
              </p>
            )}
            <label style={labelStyle}>Schedule for</label>
            <input type="datetime-local" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} style={inputStyle} />
            <div style={{ display: "flex", gap: ".5rem", marginTop: "1rem" }}>
              <button onClick={() => setScheduleFor(null)} style={{ ...buttonStyle, background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", color: "var(--color-text-secondary, #aaa)" }}>Cancel</button>
              <button onClick={schedulePost} disabled={!scheduleDate} style={buttonStyle}>Schedule</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function VariationCard({ platform, platformColor, variation, onCopy }: { platform: string; platformColor: string; variation: GeneratedVariation; onCopy: (t: string) => void }) {
  const [showFull, setShowFull] = useState(false);
  return (
    <div className="card" title={`${platform} variation ${variation.variation + 1}`} style={{ padding: "1.25rem", borderLeft: `3px solid ${platformColor}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: ".75rem" }}>
        <span style={{ fontSize: ".7rem", color: platformColor, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>
          Variation {variation.variation + 1}
        </span>
        <button onClick={() => onCopy(variation.content + (variation.hashtags?.length ? "\n\n" + variation.hashtags.join(" ") : ""))} style={{ background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", padding: ".25rem .65rem", borderRadius: 6, color: "var(--color-text-secondary, #aaa)", fontSize: ".7rem", cursor: "pointer" }}>
          📋 Copy
        </button>
      </div>

      {variation.hook && (
        <div style={{ padding: ".5rem .75rem", background: "rgba(255,184,0,0.07)", border: "1px solid rgba(255,184,0,0.2)", borderRadius: 6, marginBottom: ".75rem" }}>
          <span style={{ fontSize: ".65rem", color: "#FFB800", fontWeight: 700 }}>HOOK · </span>
          <span style={{ fontSize: ".8rem" }}>{variation.hook}</span>
        </div>
      )}

      <div style={{ fontSize: ".88rem", lineHeight: 1.6, whiteSpace: "pre-wrap", marginBottom: ".75rem", maxHeight: showFull ? "none" : 200, overflow: "hidden", position: "relative" }}>
        {variation.content}
        {!showFull && variation.content.length > 400 && (
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 60, background: "linear-gradient(transparent, var(--color-bg-card, #F1F5F9))" }} />
        )}
      </div>

      {variation.content.length > 400 && (
        <button onClick={() => setShowFull(s => !s)} style={{ background: "transparent", border: "none", color: platformColor, fontSize: ".75rem", cursor: "pointer", padding: 0, marginBottom: ".75rem" }}>
          {showFull ? "Show less ↑" : "Show more ↓"}
        </button>
      )}

      {variation.cta && (
        <div style={{ padding: ".5rem .75rem", background: "rgba(37,99,235,0.07)", border: "1px solid rgba(37,99,235,0.2)", borderRadius: 6, marginBottom: ".75rem" }}>
          <span style={{ fontSize: ".65rem", color: "#2563EB", fontWeight: 700 }}>CTA · </span>
          <span style={{ fontSize: ".8rem" }}>{variation.cta}</span>
        </div>
      )}

      {variation.hashtags?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: ".25rem", marginBottom: ".5rem" }}>
          {variation.hashtags.map((h, i) => (
            <span key={i} style={{ fontSize: ".7rem", color: platformColor, background: `${platformColor}10`, padding: ".15rem .5rem", borderRadius: 100 }}>{h}</span>
          ))}
        </div>
      )}

      {variation.media_prompt && (
        <details style={{ fontSize: ".75rem", color: "var(--color-text-muted, #888)", marginTop: ".5rem" }}>
          <summary style={{ cursor: "pointer" }}>🎨 Media prompt</summary>
          <p style={{ marginTop: ".5rem", padding: ".5rem", background: "rgba(67,56,202,0.06)", borderRadius: 4 }}>{variation.media_prompt}</p>
        </details>
      )}

      {variation.best_time && (
        <p style={{ fontSize: ".7rem", color: "var(--color-text-muted, #888)", marginTop: ".5rem" }}>
          ⏰ Best time: {variation.best_time}
        </p>
      )}
    </div>
  );
}

function PostCard({ post, onDelete, onSchedule, onMarkPosted, onCopy }: { post: SocialPost; onDelete: (id: number) => void; onSchedule: (p: SocialPost) => void; onMarkPosted: (id: number) => void; onCopy: (t: string) => void }) {
  const meta = PLATFORMS.find(p => p.key === post.platform);
  const color = meta?.color || "#888";
  const statusColors: Record<string, string> = { draft: "#888", scheduled: "#4338CA", posted: "#2563EB", failed: "#7C3AED" };
  return (
    <div className="card" style={{ padding: "1.25rem", borderLeft: `3px solid ${color}` }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: ".5rem", flexWrap: "wrap", gap: ".5rem" }}>
        <div>
          <span style={{ fontSize: ".7rem", color, fontWeight: 700 }}>{meta?.icon} {meta?.label}</span>
          <span style={{ fontSize: ".7rem", color: "var(--color-text-muted, #888)", marginLeft: ".5rem" }}>· Var {post.variation + 1}</span>
          <span style={{ fontSize: ".68rem", color: statusColors[post.status] || "#888", marginLeft: ".5rem", textTransform: "uppercase", fontWeight: 700, padding: ".15rem .5rem", background: `${statusColors[post.status] || "#888"}15`, borderRadius: 100 }}>
            {post.status}
          </span>
        </div>
        <div style={{ display: "flex", gap: ".25rem" }}>
          <button onClick={() => onCopy(post.content + (post.hashtags?.length ? "\n\n" + post.hashtags.join(" ") : ""))} title="Copy" style={iconBtnStyle}>📋</button>
          {post.status !== "posted" && <button onClick={() => onSchedule(post)} title="Schedule" style={iconBtnStyle}>📅</button>}
          {post.status === "scheduled" && <button onClick={() => onMarkPosted(post.id)} title="Mark posted" style={iconBtnStyle}>✅</button>}
          <button onClick={() => onDelete(post.id)} title="Delete" style={{ ...iconBtnStyle, color: "#7C3AED" }}>🗑</button>
        </div>
      </div>

      <p style={{ fontSize: ".75rem", color: "var(--color-text-muted, #888)", marginBottom: ".5rem" }}>
        Topic: {post.topic}
      </p>

      <div style={{ fontSize: ".85rem", lineHeight: 1.6, whiteSpace: "pre-wrap", maxHeight: 150, overflow: "hidden", marginBottom: ".5rem" }}>
        {post.content}
      </div>

      {post.hashtags && post.hashtags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: ".25rem", marginBottom: ".5rem" }}>
          {post.hashtags.slice(0, 6).map((h, i) => (
            <span key={i} style={{ fontSize: ".68rem", color, background: `${color}10`, padding: ".15rem .5rem", borderRadius: 100 }}>{h}</span>
          ))}
        </div>
      )}

      {post.scheduled_at && (
        <p style={{ fontSize: ".72rem", color: "#4338CA" }}>
          📅 Scheduled for {new Date(post.scheduled_at).toLocaleString()}
        </p>
      )}
      {post.posted_at && (
        <p style={{ fontSize: ".72rem", color: "#2563EB" }}>
          ✓ Posted {new Date(post.posted_at).toLocaleString()}
        </p>
      )}
      {post.engagement_rate > 0 && (
        <p style={{ fontSize: ".72rem", color: "var(--color-text-muted, #888)" }}>
          📊 {post.engagement_rate}% engagement · {post.likes} likes · {post.comments} comments
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card" style={{ padding: "1.25rem", borderTop: `3px solid ${color}` }}>
      <p style={{ fontSize: ".7rem", color: "var(--color-text-muted, #888)", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: ".25rem" }}>{label}</p>
      <p style={{ fontSize: "1.75rem", fontWeight: 800, color }}>{value}</p>
    </div>
  );
}

// ─── Style constants ──────────────────────────────────────────────────────────
const labelStyle: React.CSSProperties = { display: "block", fontSize: ".75rem", color: "var(--color-text-muted, #888)", marginBottom: ".4rem", marginTop: ".75rem", fontWeight: 600 };
const inputStyle: React.CSSProperties = { width: "100%", padding: ".6rem .75rem", background: "var(--color-bg-card, #F1F5F9)", border: "1px solid var(--color-border, #2a2a3e)", borderRadius: 8, color: "var(--color-text-primary, #fff)", fontSize: ".85rem", marginBottom: ".5rem" };
const buttonStyle: React.CSSProperties = { width: "100%", padding: ".75rem", background: "linear-gradient(135deg, #2563EB, #4338CA)", border: "none", borderRadius: 8, color: "#000", fontSize: ".88rem", fontWeight: 700, cursor: "pointer" };
const iconBtnStyle: React.CSSProperties = { background: "transparent", border: "1px solid var(--color-border, #2a2a3e)", padding: ".3rem .55rem", borderRadius: 6, fontSize: ".85rem", cursor: "pointer" };

