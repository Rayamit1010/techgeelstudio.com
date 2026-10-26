"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./page.module.css";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
type Client = { id: number; name: string; company?: string };
type Campaign = { id: number; name: string; objective: string; status: string; platforms: string[]; client_id: number };
type Project = { id: number; title: string; format: string; approval_status: string; version: number; client_id: number; scenes: unknown[]; renders: { status: string }[] };
type Provider = { id: number; name: string; capabilities: string[]; enabled: boolean; configured: boolean; health_status: string };
type Analytics = { records: number; totals: Record<string, number>; missing_data: string[] };
type ApiError = Error & { status?: number };
const messageOf = (error: unknown) => error instanceof Error ? error.message : "Creative Studio could not load.";

export default function CreativeStudioPage() {
  const { token } = useAuth() as { token: string };
  const [clients, setClients] = useState<Client[]>([]); const [campaigns, setCampaigns] = useState<Campaign[]>([]); const [projects, setProjects] = useState<Project[]>([]); const [providers, setProviders] = useState<Provider[]>([]); const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [clientId, setClientId] = useState(""); const [campaignName, setCampaignName] = useState(""); const [projectTitle, setProjectTitle] = useState(""); const [objective, setObjective] = useState("leads"); const [format, setFormat] = useState("reel"); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [featureUnavailable, setFeatureUnavailable] = useState(false);

  const request = useCallback(async (path: string, init?: RequestInit) => {
    const response = await fetch(`${BACKEND}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json", ...init?.headers } });
    const contentType = response.headers.get("content-type") || ""; const data = contentType.includes("json") ? await response.json() : null;
    if (!response.ok) { const fallback = response.status === 404 ? "Creative Studio is paused until its production services are enabled." : `Creative Studio request failed (${response.status}) at ${path}.`; const failure = new Error(data?.message && data.message !== "Server Error" ? data.message : fallback) as ApiError; failure.status = response.status; throw failure; }
    return data;
  }, [token]);

  const load = useCallback(async () => {
    if (!token) return; setError("");
    try { const response = await request("/api/dashboard/clients"); setClients(response?.data ?? response ?? []); } catch (loadError) { setError(messageOf(loadError)); return; }
    try { const [campaignResponse, projectResponse, providerResponse] = await Promise.all([request("/api/dashboard/creative/campaigns"), request("/api/dashboard/creative/projects"), request("/api/dashboard/creative/providers")]); setCampaigns(campaignResponse?.data ?? campaignResponse ?? []); setProjects(projectResponse?.data ?? projectResponse ?? []); setProviders(providerResponse ?? []); setFeatureUnavailable(false); }
    catch (loadError) { setFeatureUnavailable((loadError as ApiError).status === 404); setError(messageOf(loadError)); }
  }, [request, token]);

  // These effects synchronize the dashboard with authenticated API state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!clientId || featureUnavailable) { setAnalytics(null); return; } request(`/api/dashboard/creative/analytics?client_id=${clientId}`).then(setAnalytics).catch((analyticsError) => setError(messageOf(analyticsError))); }, [clientId, featureUnavailable, request]);
  const run = async (action: () => Promise<unknown>) => { setBusy(true); setError(""); try { await action(); await load(); } catch (runError) { setError(messageOf(runError)); } finally { setBusy(false); } };
  const createCampaign = () => run(async () => { if (!clientId || !campaignName.trim()) throw new Error("Choose a client and campaign name."); await request("/api/dashboard/creative/campaigns", { method: "POST", body: JSON.stringify({ client_id: Number(clientId), name: campaignName, objective, message, audience: ["business decision makers"], platforms: ["instagram", "facebook"] }) }); setCampaignName(""); setMessage(""); });
  const createProject = () => run(async () => { if (!clientId || !projectTitle.trim()) throw new Error("Choose a client and project title."); await request("/api/dashboard/creative/projects", { method: "POST", body: JSON.stringify({ client_id: Number(clientId), title: projectTitle, format, scenes: [{ scene_type: "hook", duration_ms: 1500, content: { text: "Add the opening hook" } }, { scene_type: "cta", duration_ms: 1500, content: { text: "Add the call to action" } }] }) }); setProjectTitle(""); });
  const visibleCampaigns = clientId ? campaigns.filter((item) => item.client_id === Number(clientId)) : campaigns; const visibleProjects = clientId ? projects.filter((item) => item.client_id === Number(clientId)) : projects; const disabled = busy || featureUnavailable;

  return <main className={styles.page}>
    <header className={styles.hero}><div><p className={styles.eyebrow}>CREATIVE OPERATIONS</p><h1>Creative Studio 2.0</h1><p className={styles.subtitle}>Brief, storyboard, approve, render, and learn from one guarded workflow.</p></div><button className={styles.secondaryButton} onClick={() => void load()} disabled={busy}>Refresh</button></header>
    {featureUnavailable ? <section className={styles.paused} role="status"><div className={styles.statusIcon}>◌</div><div><strong>Creative Studio is paused for production safety.</strong><p>Its API is waiting for migrations, private storage, FFmpeg/Sharp, and a persistent queue worker. Once those checks pass, set <code>CREATIVE_STUDIO_ENABLED=true</code> on the backend and refresh this page.</p></div></section> : null}
    {error && !featureUnavailable ? <div className={styles.error} role="alert">{error}</div> : null}
    <section className={styles.clientBar}><div><span className={styles.label}>WORKING CLIENT</span><p>Keep briefs, brand rules, and outcomes scoped to one client.</p></div><select id="creative-client" value={clientId} onChange={(event) => setClientId(event.target.value)} aria-label="Working client" className={styles.select}><option value="">All clients</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}</select></section>
    <div className={styles.formGrid}>
      <section className={styles.card}><div className={styles.cardHeading}><span className={styles.step}>01</span><div><h2>New campaign brief</h2><p>Define the message before generating creative.</p></div></div><label>Campaign name<input value={campaignName} onChange={(event) => setCampaignName(event.target.value)} placeholder="e.g. Diwali lead generation" disabled={disabled} /></label><label>Objective<select value={objective} onChange={(event) => setObjective(event.target.value)} disabled={disabled}>{["reach", "awareness", "engagement", "traffic", "leads", "appointments", "sales", "retargeting"].map((value) => <option key={value}>{value}</option>)}</select></label><label>Main message<textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Offer, audience insight, or key promise" disabled={disabled} /></label><button className={styles.primaryButton} disabled={disabled} onClick={() => void createCampaign()}>Create campaign <span>→</span></button></section>
      <section className={styles.card}><div className={styles.cardHeading}><span className={styles.step}>02</span><div><h2>New storyboard</h2><p>Start with editable hook and CTA scenes.</p></div></div><label>Project title<input value={projectTitle} onChange={(event) => setProjectTitle(event.target.value)} placeholder="e.g. Founder story reel" disabled={disabled} /></label><label>Creative format<select value={format} onChange={(event) => setFormat(event.target.value)} disabled={disabled}>{["reel", "story", "short", "carousel", "post", "thumbnail"].map((value) => <option key={value}>{value}</option>)}</select></label><div className={styles.guardrail}><span>✓</span><p>Rendering stays locked until QA and approval pass.</p></div><button className={styles.tealButton} disabled={disabled} onClick={() => void createProject()}>Create storyboard <span>→</span></button></section>
    </div>
    <div className={styles.contentGrid}><section className={styles.card}><div className={styles.sectionHeading}><h2>Campaigns</h2><span>{visibleCampaigns.length}</span></div>{visibleCampaigns.length === 0 ? <p className={styles.empty}>No campaign briefs yet.</p> : visibleCampaigns.map((campaign) => <article className={styles.listItem} key={campaign.id}><strong>{campaign.name}</strong><small>{campaign.objective} · {campaign.status} · {campaign.platforms.join(", ")}</small></article>)}</section><section className={styles.card}><div className={styles.sectionHeading}><h2>Projects and renders</h2><span>{visibleProjects.length}</span></div>{visibleProjects.length === 0 ? <p className={styles.empty}>No storyboards yet.</p> : visibleProjects.map((project) => <article className={styles.listItem} key={project.id}><strong>{project.title}</strong><small>{project.format} · v{project.version} · {project.approval_status}</small><small>Render: {project.renders[0]?.status || "not queued"}</small></article>)}</section></div>
    <div className={styles.contentGrid}><section className={styles.card}><div className={styles.sectionHeading}><h2>90-day outcomes</h2><span>Insights</span></div>{!clientId ? <p className={styles.empty}>Select a client to view attributed performance.</p> : analytics ? <>{Object.entries(analytics.totals).map(([key, value]) => <div className={styles.metric} key={key}><span>{key}</span><strong>{value.toLocaleString()}</strong></div>)}{analytics.missing_data.length > 0 ? <p className={styles.warning}>Missing: {analytics.missing_data.join(", ")}</p> : null}</> : <p className={styles.empty}>Loading outcomes…</p>}</section><section className={styles.card}><div className={styles.sectionHeading}><h2>Provider readiness</h2><span>{providers.length ? `${providers.filter((provider) => provider.enabled && provider.configured).length}/${providers.length} ready` : "Setup"}</span></div>{providers.length === 0 ? <p className={styles.empty}>Provider checks appear when Creative Studio is enabled.</p> : providers.map((provider) => <div className={styles.provider} key={provider.id}><span><strong>{provider.name}</strong><small>{provider.capabilities.join(", ")}</small></span><b className={provider.enabled && provider.configured ? styles.ready : styles.off}>{provider.enabled && provider.configured ? provider.health_status : "Not configured"}</b></div>)}</section></div>
  </main>;
}
