"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface DailyPoint { day: string; views: number }
interface PathRow { path: string; views: number }
interface SourceRow { referrer_host: string; views: number }
interface Summary {
  days: number;
  total: number;
  daily: DailyPoint[];
  top_pages: PathRow[];
  sources: SourceRow[];
}

const RANGES = [7, 30, 90] as const;

export default function TrafficPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/analytics/traffic?days=${days}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error(`Failed to load (${r.status})`);
      setData(await r.json());
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load traffic");
    } finally {
      setLoading(false);
    }
  }, [token, BACKEND, days]);

  useEffect(() => { load(); }, [load]);

  // The reason this page exists: a collapse must be impossible to miss.
  // Chatbot conversations went 13 → 1 → 0 across May/June and nobody noticed
  // for two months, because the numbers only lived inside GA4.
  const recent = data?.daily.slice(-7) ?? [];
  const recentViews = recent.reduce((s, d) => s + Number(d.views), 0);
  const prior = data?.daily.slice(-14, -7) ?? [];
  const priorViews = prior.reduce((s, d) => s + Number(d.views), 0);
  const collapsed = !!data && data.total > 0 && recentViews === 0;
  const dropping = priorViews >= 10 && recentViews < priorViews * 0.5;
  const noData = !!data && data.total === 0;

  const max = Math.max(1, ...(data?.daily.map(d => Number(d.views)) ?? [1]));

  return (
    <div className="tf-page">
      <header className="tf-head">
        <div>
          <h1>Traffic</h1>
          <p>First-party counts from our own site — no Google login required. Bots excluded.</p>
        </div>
        <div className="tf-ranges">
          {RANGES.map(r => (
            <button key={r} className={`tf-range${days === r ? " tf-range--on" : ""}`} onClick={() => setDays(r)}>
              {r}d
            </button>
          ))}
        </div>
      </header>

      {err && <div className="tf-alert tf-alert--err">{err}</div>}

      {noData && (
        <div className="tf-alert">
          <strong>No visits recorded yet.</strong> Tracking started recently — if this is still empty
          in a few days with the site live, something is wrong with the beacon.
        </div>
      )}

      {collapsed && (
        <div className="tf-alert tf-alert--bad">
          <strong>No visits in the last 7 days.</strong> There was traffic earlier in this period, so
          this is a collapse, not a slow start. Check the site is reachable and that Search Console
          has not flagged an indexing problem.
        </div>
      )}

      {!collapsed && dropping && (
        <div className="tf-alert tf-alert--warn">
          <strong>Traffic is down sharply.</strong> {recentViews} views in the last 7 days versus{" "}
          {priorViews} the week before.
        </div>
      )}

      {loading ? (
        <p className="tf-muted">Loading…</p>
      ) : data ? (
        <>
          <div className="tf-stats">
            <div className="tf-stat"><span>{data.total}</span><label>views · {days}d</label></div>
            <div className="tf-stat"><span>{recentViews}</span><label>last 7 days</label></div>
            <div className="tf-stat"><span>{data.top_pages.length}</span><label>pages viewed</label></div>
            <div className="tf-stat"><span>{data.sources.length}</span><label>referring sites</label></div>
          </div>

          <section className="tf-card">
            <h2>Daily views</h2>
            {data.daily.length === 0 ? <p className="tf-muted">Nothing yet.</p> : (
              <div className="tf-bars">
                {data.daily.map(d => (
                  <div key={d.day} className="tf-bar" title={`${d.day}: ${d.views}`}>
                    <div className="tf-bar-fill" style={{ height: `${Math.max(2, (Number(d.views) / max) * 100)}%` }} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="tf-two">
            <section className="tf-card">
              <h2>Top pages</h2>
              {data.top_pages.length === 0 ? <p className="tf-muted">Nothing yet.</p> : (
                <ul className="tf-list">
                  {data.top_pages.map(p => (
                    <li key={p.path}><code>{p.path}</code><span>{p.views}</span></li>
                  ))}
                </ul>
              )}
            </section>

            <section className="tf-card">
              <h2>Where they came from</h2>
              {data.sources.length === 0 ? (
                <p className="tf-muted">
                  No referrers recorded — visits so far are direct or from an app that strips the
                  referrer. Search traffic would show up here as google.com.
                </p>
              ) : (
                <ul className="tf-list">
                  {data.sources.map(s => (
                    <li key={s.referrer_host}><span>{s.referrer_host}</span><span>{s.views}</span></li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}

      <style>{`
        .tf-page { padding: 1.5rem; max-width: 1000px; }
        .tf-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.2rem; }
        .tf-head h1 { margin: 0 0 .3rem; font-size: 1.5rem; }
        .tf-head p { margin: 0; color: #475569; font-size: .88rem; }
        .tf-ranges { display: flex; gap: .3rem; }
        .tf-range { padding: .35rem .7rem; border: 1px solid #CBD5E1; background: #FFFFFF; border-radius: 7px; font: inherit; font-size: .85rem; cursor: pointer; }
        .tf-range--on { background: #2563EB; border-color: #2563EB; color: #FFFFFF; font-weight: 600; }
        .tf-alert { padding: .8rem 1rem; border-radius: 10px; margin-bottom: 1rem; font-size: .9rem; line-height: 1.55;
          background: #EFF6FF; border: 1px solid #BFDBFE; color: #1E3A8A; }
        .tf-alert--warn { background: #FEF3C7; border-color: #FCD34D; color: #713F12; }
        .tf-alert--bad  { background: #FEE2E2; border-color: #FCA5A5; color: #991B1B; }
        .tf-alert--err  { background: #FEE2E2; border-color: #FCA5A5; color: #991B1B; }
        .tf-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: .7rem; margin-bottom: 1rem; }
        .tf-stat { padding: .9rem 1rem; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF; }
        .tf-stat span { display: block; font-size: 1.6rem; font-weight: 700; color: #0F172A; }
        .tf-stat label { font-size: .78rem; color: #64748B; }
        .tf-card { padding: 1rem 1.1rem; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF; margin-bottom: 1rem; }
        .tf-card h2 { margin: 0 0 .8rem; font-size: 1rem; }
        .tf-bars { display: flex; align-items: flex-end; gap: 2px; height: 130px; }
        .tf-bar { flex: 1; height: 100%; display: flex; align-items: flex-end; }
        .tf-bar-fill { width: 100%; background: #2563EB; border-radius: 2px 2px 0 0; }
        .tf-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
        .tf-list { list-style: none; margin: 0; padding: 0; }
        .tf-list li { display: flex; justify-content: space-between; gap: 1rem; padding: .4rem 0; border-bottom: 1px solid #F1F5F9; font-size: .87rem; }
        .tf-list li:last-child { border-bottom: none; }
        .tf-list code { color: #334155; font-size: .84rem; word-break: break-all; }
        .tf-muted { color: #64748B; font-size: .88rem; }
      `}</style>
    </div>
  );
}
