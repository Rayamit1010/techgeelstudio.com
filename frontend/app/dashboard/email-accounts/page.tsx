"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import MailboxWorkspace from "./MailboxWorkspace";
import { Account, errorMessage, useMailboxData, useMailboxRequest } from "./mailbox-client";
import styles from "./page.module.css";

function MailPage() {
  const request = useMailboxRequest();
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [replacement, setReplacement] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { data, error: loadError, loading } = useMailboxData<{ accounts: Account[]; imap_available: boolean; provider: string }>("/accounts", revision);
  const account = data?.accounts.find(a => a.id === selected) ?? data?.accounts[0];

  async function connect() {
    setBusy(true); setError("");
    try {
      const response = await request("/accounts", { method: "POST", body: JSON.stringify({ label, email, password }) });
      const payload: { account: Account } = await response.json();
      setPassword(""); setLabel(""); setEmail(""); setConnectOpen(false);
      setSelected(payload.account.id); setRevision(r => r + 1);
    } catch (e) { setError(errorMessage(e)); }
    finally { setPassword(""); setBusy(false); }
  }

  async function updatePassword() {
    if (!account) return;
    setBusy(true); setError("");
    try {
      await request(`/accounts/${account.id}/credentials`, { method: "PUT", body: JSON.stringify({ password: replacement }) });
      setRevision(r => r + 1);
    } catch (e) { setError(errorMessage(e)); }
    finally { setReplacement(""); setBusy(false); }
  }

  return <main className={styles.page}>
    <header className={styles.hero}><div><p className={styles.eyebrow}>TECHGEEKSTUDIO · MAIL WORKSPACE</p><h1>Your mail, in one place.</h1><p>Browse folders, read conversations, reply and manage your connected Hostinger Email accounts.</p></div><a href="/dashboard/agents">Agent dashboard →</a></header>
    <div className={styles.toolbar}><button className={styles.primary} disabled={busy} onClick={() => setConnectOpen(v => !v)}>{connectOpen ? "Hide connection form" : "Connect mailbox"}</button><a href="/dashboard/automation">Automation outbox</a><a href="/dashboard/email">Email campaigns</a></div>
    <p className={styles.safety}>Private to your admin login. Mail is loaded directly from connected accounts. No inbox contents are sent to an AI model. Sending requires your review; deletion moves mail to Trash.</p>
    {(error || loadError) && <p role="alert" className={styles.error}>{error || loadError}</p>}
    {loading && <p role="status">Loading connected mailboxes…</p>}
    {data && !data.imap_available && <p role="alert" className={styles.error}>Server setup required: enable the PHP IMAP extension in Hostinger. Mailbox reading and connection checks are unavailable until this is enabled.</p>}
    {(connectOpen || data?.accounts.length === 0) && <section className={styles.connection}><h2>Connect a Hostinger Email mailbox</h2><p>Connect each mailbox you want to manage. Use its mailbox password, not your Hostinger account password. Titan, Gmail and Microsoft 365 accounts are not supported by this adapter.</p>
      <form onSubmit={e => { e.preventDefault(); void connect(); }}>
        <label>Account label<input required maxLength={100} autoComplete="off" value={label} onChange={e => setLabel(e.target.value)} placeholder="Amit · Digital Marketing" disabled={busy} /></label>
        <label>Email address<input required type="email" maxLength={254} autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="amit.ray@techgeekstudio.com" disabled={busy} /></label>
        <label>Mailbox password<input required type="password" maxLength={512} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} disabled={busy} /></label>
        <p className={styles.muted}>IMAP over TLS, port 993. SMTP over TLS, port 465. Credentials are encrypted on the server and never returned to the browser.</p>
        <button className={styles.primary} disabled={busy || !data?.imap_available}>{busy ? "Checking connection…" : "Verify & connect"}</button>
      </form>
    </section>}
    {account && <><div className={styles.accountBar}><label>Mailbox<select value={account.id} disabled={busy} onChange={e => { if (window.confirm("Switch mailbox? Save any open draft changes first.")) setSelected(Number(e.target.value)); }}>{data?.accounts.map(a => <option key={a.id} value={a.id}>{a.label} · {a.email}</option>)}</select></label>
      <details><summary>Update password</summary><form onSubmit={e => { e.preventDefault(); void updatePassword(); }}><label>New mailbox password<input type="password" required autoComplete="new-password" maxLength={512} value={replacement} onChange={e => setReplacement(e.target.value)} disabled={busy} /></label><button disabled={busy}>Verify & update</button></form></details></div>
      <MailboxWorkspace key={account.id} account={account} /></>}
  </main>;
}

export default function EmailAccountsAgentPage() {
  const { token, loading } = useAuth();
  if (loading) return <p role="status">Checking sign-in…</p>;
  if (!token) return <p>Please sign in to manage your mailboxes.</p>;
  return <MailPage key={token} />;
}
