"use client";
/* eslint-disable react-hooks/set-state-in-effect -- mailbox sync effects intentionally update the view from authenticated API responses. */

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { dashboardMail, EmailReplyTriage, MailAccountSummary, MailFolder, MailMessage, MailReplyDraft } from "@/lib/api";

const defaultFolders: MailFolder[] = ["INBOX", "INBOX.Sent", "INBOX.Drafts", "INBOX.Junk", "INBOX.Trash"].map((mailbox) => ({ mailbox, name: mailboxLabel(mailbox) }));
function mailboxLabel(mailbox: string): string {
  const leaf = mailbox.split(/[./\\]/).pop()?.toLowerCase() || mailbox.toLowerCase();
  if (leaf === "inbox") return "Inbox";
  if (leaf === "sent" || leaf === "sent items") return "Sent";
  if (leaf === "drafts") return "Drafts";
  if (leaf === "junk" || leaf === "spam") return "Spam";
  if (["trash", "deleted", "deleted items", "deleted messages"].includes(leaf)) return "Trash";
  return mailbox.split(/[./\\]/).pop() || mailbox;
}

export default function MailboxPage() {
  const { token } = useAuth() as { token: string | null };
  const [accounts, setAccounts] = useState<MailAccountSummary[]>([]);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [folders, setFolders] = useState<MailFolder[]>(defaultFolders);
  const [folder, setFolder] = useState("INBOX");
  const [messages, setMessages] = useState<MailMessage[]>([]);
  const [selected, setSelected] = useState<MailMessage | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [triage, setTriage] = useState<EmailReplyTriage | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [replyPreview, setReplyPreview] = useState<MailReplyDraft | null>(null);
  const [messageLoading, setMessageLoading] = useState(false);
  const [mutating, setMutating] = useState(false);
  const listRequest = useRef(0);
  const readerRequest = useRef(0);
  const folderRequest = useRef(0);
  const mutationLock = useRef(false);
  const draftLock = useRef<number | null>(null);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : "Mailbox operation failed.");
  const loadAccounts = useCallback(async () => {
    if (!token) return; setLoading(true); setError("");
    try { const result = await dashboardMail.accounts(token); setAccounts(result.accounts || []); setAccountId((current) => current && result.accounts.some((item) => item.id === current) ? current : result.accounts[0]?.id || null); }
    catch (e) { fail(e); } finally { setLoading(false); }
  }, [token]);
  const loadFolders = useCallback(async () => {
    if (!token || !accountId) return;
    const request = ++folderRequest.current;
    try { const result = await dashboardMail.folders(token, accountId); if (request === folderRequest.current) setFolders((result.folders || []).map((item) => ({ ...item, name: item.name || mailboxLabel(item.mailbox) }))); } catch (e) { if (request === folderRequest.current) fail(e); }
  }, [accountId, token]);
  const loadMessages = useCallback(async () => {
    if (!token || !accountId) { setMessages([]); return; }
    const request = ++listRequest.current;
    ++readerRequest.current;
    setWorking(true); setError(""); setMessages([]); setSelected(null); setTriage(null); setReplyPreview(null); setDrafting(false); setMessageLoading(false);
    try { const result = await dashboardMail.messages(token, accountId, { folder, search: search || undefined, limit: 50 }); if (request === listRequest.current) setMessages(result.messages || []); }
    catch (e) { if (request === listRequest.current) fail(e); } finally { if (request === listRequest.current) setWorking(false); }
  }, [accountId, folder, search, token]);
  useEffect(() => { void loadAccounts(); }, [loadAccounts]);
  useEffect(() => { void loadFolders(); }, [loadFolders]);
  useEffect(() => { void loadMessages(); }, [loadMessages]);
  useEffect(() => () => { ++readerRequest.current; ++listRequest.current; ++folderRequest.current; }, []);

  const account = accounts.find((item) => item.id === accountId) || null;
  const inTrash = mailboxLabel(folder) === "Trash";
  const resetReader = () => {
    ++readerRequest.current; ++listRequest.current;
    setSelected(null); setMessages([]); setTriage(null); setReplyPreview(null); setDrafting(false); setMessageLoading(false); setNotice(""); setError("");
  };
  const openMessage = async (message: MailMessage) => {
    if (!token || !accountId || mutationLock.current) return;
    const request = ++readerRequest.current;
    setSelected(message); setTriage(null); setReplyPreview(null); setDrafting(false); setMessageLoading(true); setError("");
    try {
      const result = await dashboardMail.message(token, accountId, message.uid, folder);
      if (request !== readerRequest.current) return;
      setSelected(result.message);
      if (!message.seen) {
        await dashboardMail.flags(token, accountId, message.uid, { folder, seen: true });
        if (request === readerRequest.current) setMessages((rows) => rows.map((row) => row.uid === message.uid ? { ...row, seen: true } : row));
      }
    } catch (e) { if (request === readerRequest.current) { fail(e); setSelected(null); } }
    finally { if (request === readerRequest.current) setMessageLoading(false); }
  };
  const analyze = async () => { if (!token || !accountId || !selected) return; setWorking(true); try { const result = await dashboardMail.triage(token, accountId, selected.uid, folder); setTriage(result.triage); } catch (e) { fail(e); } finally { setWorking(false); } };
  const draftReply = async () => {
    if (!token || !accountId || !selected || messageLoading || mutationLock.current) return;
    const request = readerRequest.current;
    if (draftLock.current === request) return;
    draftLock.current = request;
    setDrafting(true); setReplyPreview(null); setError(""); setNotice("");
    try {
      const result = await dashboardMail.replyDraft(token, accountId, selected.uid, folder);
      if (request !== readerRequest.current) return;
      setTriage(result.triage);
      setReplyPreview(result.draft);
      setNotice(result.draft ? `Reply draft #${result.draft.id} is ready to review. No email was sent.` : result.message);
    } catch (e) {
      if (request === readerRequest.current) fail(e);
    } finally {
      if (request === draftLock.current) draftLock.current = null;
      if (request === readerRequest.current) setDrafting(false);
    }
  };
  const remove = async () => {
    if (!token || !accountId || !selected || messageLoading || inTrash || mutationLock.current) return;
    mutationLock.current = true; setMutating(true); setError(""); setNotice("");
    try { await dashboardMail.remove(token, accountId, selected.uid, folder); setSelected(null); setNotice("Message moved to Trash. Open Trash to restore it."); await loadMessages(); }
    catch (e) { fail(e); } finally { mutationLock.current = false; setMutating(false); }
  };
  const move = async (destination: string) => {
    if (!token || !accountId || !selected || messageLoading || mutationLock.current) return;
    mutationLock.current = true; setMutating(true); setError(""); setNotice("");
    try { await dashboardMail.move(token, accountId, selected.uid, folder, destination); setSelected(null); setNotice(inTrash && destination === "INBOX" ? "Message restored to Inbox." : `Moved to ${mailboxLabel(destination)}.`); await loadMessages(); }
    catch (e) { fail(e); } finally { mutationLock.current = false; setMutating(false); }
  };

  return <main className="mailbox-page">
    <header className="mailbox-hero"><div><p className="mailbox-kicker">EMAIL AGENT · LIVE MAILBOX</p><h1>All your mail, one workspace</h1><p>Read, search, organize and send from connected accounts. Credentials stay encrypted on the server.</p></div><div className="mailbox-actions"><button className="mailbox-button mailbox-button--ghost" onClick={() => { resetReader(); void loadAccounts(); void loadFolders(); void loadMessages(); }} disabled={mutating}>Refresh</button><button className="mailbox-button" onClick={() => setComposeOpen(true)} disabled={!account}>Compose</button></div></header>
    {notice && <div className="mailbox-notice" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
    {error && <div className="mailbox-error" role="alert">{error}<button onClick={() => setError("")}>Dismiss</button></div>}
    {!loading && !accounts.length && <section className="mailbox-empty"><strong>No mailbox accounts connected</strong><p>Add an account from Email Accounts Agent before opening the live inbox.</p><a href="/dashboard/email-accounts">Open Email Accounts Agent →</a></section>}
    {accounts.length > 0 && <section className="mailbox-shell">
      <aside className="mailbox-sidebar"><label className="mailbox-label" htmlFor="mail-account">Account</label><select id="mail-account" className="mailbox-select" value={accountId || ""} disabled={mutating} onChange={(e) => { resetReader(); ++folderRequest.current; setFolders([]); setAccountId(Number(e.target.value)); setFolder("INBOX"); }}>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.address}</option>)}</select><a className="mailbox-add-account" href="/dashboard/email-accounts">＋ Add or create mailbox</a><div className="mailbox-sidebar-heading">Folders <button onClick={() => void loadFolders()} disabled={mutating} aria-label="Refresh folders">↻</button></div><nav className="mailbox-folders">{folders.map((item) => <button key={item.mailbox} className={folder === item.mailbox ? "active" : ""} disabled={mutating} onClick={() => { resetReader(); if (item.mailbox === folder) void loadMessages(); else setFolder(item.mailbox); }}>{item.name === "Inbox" ? "▣" : item.name === "Sent" ? "↗" : item.name === "Drafts" ? "✎" : item.name === "Spam" ? "⚠" : item.name === "Trash" ? "⌫" : "□"} {item.name}</button>)}</nav><div className="mailbox-account-meta"><strong>{account?.status || "not tested"}</strong><span>{account?.provider} · {account?.address}</span></div></aside>
      <section className="mailbox-content"><div className="mailbox-toolbar"><div><h2>{folder}</h2><span>{working ? "Syncing…" : `${messages.length} messages`}</span></div><form className="mailbox-search" onSubmit={(event) => { event.preventDefault(); if (!mutating) void loadMessages(); }}><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this folder" aria-label="Search messages" disabled={mutating}/><button disabled={mutating}>Search</button></form></div><div className="mailbox-columns"><div className="mailbox-list">{!messages.length && !working ? <div className="mailbox-list-empty">No messages found in this folder.</div> : messages.map((message) => <button key={message.uid} className={`mailbox-row ${!message.seen ? "unread" : ""} ${selected?.uid === message.uid ? "selected" : ""}`} disabled={mutating} onClick={() => void openMessage(message)}><span className="mailbox-dot"/><span className="mailbox-row-main"><strong>{message.from || "Unknown sender"}</strong><span>{message.subject || "(no subject)"}</span></span><time>{message.date ? new Date(message.date).toLocaleDateString() : ""}</time></button>)}</div><article className="mailbox-reader">{selected ? <><div className="mailbox-reader-head"><div><p>{selected.from}</p><h3>{selected.subject || "(no subject)"}</h3><small>{selected.date || ""} · To {selected.to || account?.address}</small></div><div className="mailbox-reader-actions"><select aria-label="Move message" value="" disabled={working || mutating || messageLoading} onChange={(event) => { if (event.target.value) void move(event.target.value); }}><option value="">Move to…</option>{folders.filter((item) => item.mailbox !== folder).map((item) => <option key={item.mailbox} value={item.mailbox}>{item.name}</option>)}</select>{inTrash ? <button onClick={() => void move("INBOX")} disabled={working || mutating || messageLoading}>Restore to Inbox</button> : <button onClick={() => void remove()} disabled={working || mutating || messageLoading}>Move to Trash</button>}</div></div><pre className="mailbox-body">{messageLoading ? "Loading message…" : selected.body || "No readable body was returned by the provider."}</pre></> : <div className="mailbox-reader-empty"><span>✉</span><strong>Select a message</strong><p>Open a message to read it, mark it seen, move it to Trash or restore it.</p></div>}</article></div></section>
    </section>}
    {selected && account && <div className="mailbox-agent-tools"><strong>Email Reply Agent</strong><span>{triage ? `${triage.category} · ${triage.priority} priority · ${triage.confidence}% confidence` : "Analyze this message before drafting"}</span><button className="mailbox-button mailbox-button--ghost" onClick={() => void analyze()} disabled={working || mutating || messageLoading}>Analyze</button><button className="mailbox-button" onClick={() => void draftReply()} disabled={drafting || mutating || messageLoading}>{drafting ? "Drafting…" : "Create review draft"}</button></div>}
    {selected && account && replyPreview && (
      <section className="mailbox-reader mailbox-reply-preview" aria-label="Unsent reply preview">
        <div className="mailbox-compose-head">
          <h2>Unsent reply draft #{replyPreview.id}</h2>
          <button type="button" onClick={() => setReplyPreview(null)} aria-label="Close reply preview">×</button>
        </div>
        <p><strong>From:</strong> {account.address}</p>
        <p><strong>To:</strong> {Array.isArray(replyPreview.to) && replyPreview.to.length ? replyPreview.to.join(", ") : "Not supplied"}</p>
        <p><strong>Subject:</strong> {replyPreview.subject}</p>
        <p className="mailbox-reply-body">{replyPreview.text_body || "No draft text was returned."}</p>
        <small>Preview only. Closing this panel does not discard the saved draft.</small>
      </section>
    )}
    {composeOpen && account && <ComposeDialog token={token} account={account} onClose={() => setComposeOpen(false)} onSent={() => { setComposeOpen(false); setNotice("Message sent."); }} onError={fail} />}
    <style>{styles}</style><style>{`.mailbox-agent-tools{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;padding:.8rem 1rem;margin:0 0 1rem;border:1px solid rgba(99,102,241,.25);border-radius:12px;background:rgba(99,102,241,.06)}.mailbox-agent-tools strong{font-size:.8rem;color:#3730a3}.mailbox-reply-preview{padding:1rem;margin-bottom:1rem}.mailbox-reply-body{white-space:pre-wrap;overflow-wrap:anywhere}.mailbox-agent-tools span{font-size:.75rem;color:var(--color-text-muted);flex:1}`}</style>
  </main>;
}

function ComposeDialog({ token, account, onClose, onSent, onError }: { token: string | null; account: MailAccountSummary; onClose: () => void; onSent: () => void; onError: (e: unknown) => void }) {
  const [to, setTo] = useState(""); const [subject, setSubject] = useState(""); const [body, setBody] = useState(""); const [sending, setSending] = useState(false);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!token) return; setSending(true); try { await dashboardMail.send(token, account.id, { to, subject, text_body: body, from_name: account.name }); onSent(); } catch (e) { onError(e); } finally { setSending(false); } };
  return <div className="mailbox-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="mailbox-compose" onSubmit={submit}><div className="mailbox-compose-head"><div><p>FROM {account.address}</p><h2>New message</h2></div><button type="button" onClick={onClose} aria-label="Close compose">×</button></div><label>To<input type="email" value={to} onChange={(event) => setTo(event.target.value)} required placeholder="recipient@company.com" /></label><label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} required placeholder="Subject" /></label><label>Message<textarea value={body} onChange={(event) => setBody(event.target.value)} required rows={10} placeholder="Write your message…" /></label><div className="mailbox-compose-actions"><button type="button" className="mailbox-button mailbox-button--ghost" onClick={onClose}>Cancel</button><button className="mailbox-button" disabled={sending}>{sending ? "Sending…" : "Send message"}</button></div></form></div>;
}

const styles = `.mailbox-page{max-width:1400px;margin:0 auto;padding:clamp(1rem,3vw,2.2rem);color:var(--color-text-primary)}.mailbox-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;padding:clamp(1.2rem,3vw,2rem);border-radius:22px;background:linear-gradient(135deg,#0f172a,#312e81);color:#fff;box-shadow:0 16px 40px rgba(15,23,42,.16);margin-bottom:1rem}.mailbox-kicker{margin:0 0 .45rem;color:#c7d2fe;font-weight:800;font-size:.7rem;letter-spacing:.13em}.mailbox-hero h1{margin:0;font-size:clamp(1.65rem,4vw,2.4rem);letter-spacing:-.04em}.mailbox-hero p:not(.mailbox-kicker){max-width:630px;margin:.6rem 0 0;color:#dbeafe;line-height:1.5}.mailbox-actions{display:flex;gap:.55rem;flex-wrap:wrap}.mailbox-button{border:0;border-radius:10px;background:#818cf8;color:#fff;padding:.65rem .9rem;font:inherit;font-size:.8rem;font-weight:800;cursor:pointer}.mailbox-button:disabled{opacity:.55;cursor:not-allowed}.mailbox-button--ghost{background:transparent;border:1px solid #94a3b8}.mailbox-notice,.mailbox-error{display:flex;justify-content:space-between;gap:1rem;align-items:center;padding:.7rem .9rem;border-radius:10px;margin-bottom:1rem;font-size:.84rem}.mailbox-notice{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}.mailbox-error{background:#fef2f2;border:1px solid #fecaca;color:#991b1b}.mailbox-notice button,.mailbox-error button{border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer}.mailbox-empty{padding:3rem 1.2rem;border:1px dashed var(--color-border);border-radius:16px;text-align:center;background:var(--color-bg-card)}.mailbox-empty strong{font-size:1.1rem}.mailbox-empty p{color:var(--color-text-muted)}.mailbox-empty a{color:#4f46e5;font-weight:800;text-decoration:none}.mailbox-shell{display:grid;grid-template-columns:260px minmax(0,1fr);min-height:640px;border:1px solid var(--color-border);border-radius:18px;overflow:hidden;background:var(--color-bg-card);box-shadow:0 10px 28px rgba(15,23,42,.06)}.mailbox-sidebar{padding:1rem;border-right:1px solid var(--color-border);background:color-mix(in srgb,var(--color-bg-card) 94%,#6366f1)}.mailbox-label{display:block;font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;font-weight:800;color:var(--color-text-muted);margin-bottom:.4rem}.mailbox-select,.mailbox-search input,.mailbox-compose input,.mailbox-compose textarea{width:100%;border:1px solid var(--color-border);border-radius:9px;padding:.65rem .7rem;background:var(--color-bg-card);color:var(--color-text-primary);font:inherit}.mailbox-add-account{display:block;margin-top:.55rem;color:#4f46e5;font-size:.73rem;font-weight:800;text-decoration:none}.mailbox-sidebar-heading{display:flex;justify-content:space-between;align-items:center;margin:1.4rem 0 .5rem;color:var(--color-text-muted);font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em}.mailbox-sidebar-heading button{border:0;background:transparent;color:#4f46e5;font-size:1rem;cursor:pointer}.mailbox-folders{display:grid;gap:.2rem}.mailbox-folders button{display:flex;gap:.55rem;align-items:center;border:0;background:transparent;border-radius:8px;padding:.62rem .7rem;color:var(--color-text-primary);text-align:left;font:inherit;cursor:pointer}.mailbox-folders button:hover,.mailbox-folders button.active{background:#eef2ff;color:#3730a3;font-weight:800}.mailbox-account-meta{margin-top:2rem;padding:.8rem;border-radius:10px;background:rgba(99,102,241,.09);display:grid;gap:.25rem}.mailbox-account-meta strong{font-size:.72rem;color:#047857;text-transform:uppercase}.mailbox-account-meta span{font-size:.73rem;color:var(--color-text-muted);overflow-wrap:anywhere}.mailbox-content{min-width:0}.mailbox-toolbar{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem;border-bottom:1px solid var(--color-border)}.mailbox-toolbar h2{margin:0;font-size:1.1rem}.mailbox-toolbar span{font-size:.75rem;color:var(--color-text-muted)}.mailbox-search{display:flex;gap:.4rem;max-width:360px}.mailbox-search button{border:0;border-radius:8px;background:#4f46e5;color:#fff;padding:.6rem .8rem;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}.mailbox-columns{display:grid;grid-template-columns:minmax(260px,.8fr) minmax(0,1.2fr);min-height:580px}.mailbox-list{border-right:1px solid var(--color-border);overflow:auto}.mailbox-list-empty{padding:2rem 1rem;text-align:center;color:var(--color-text-muted);font-size:.85rem}.mailbox-row{width:100%;display:flex;gap:.55rem;align-items:flex-start;text-align:left;border:0;border-bottom:1px solid var(--color-border);padding:.85rem .8rem;background:transparent;color:var(--color-text-primary);cursor:pointer}.mailbox-row:hover,.mailbox-row.selected{background:#f5f3ff}.mailbox-row.unread .mailbox-row-main strong{color:#3730a3}.mailbox-dot{width:7px;height:7px;border-radius:50%;background:transparent;margin-top:.35rem;flex:0 0 auto}.mailbox-row.unread .mailbox-dot{background:#6366f1}.mailbox-row-main{display:grid;gap:.25rem;min-width:0;flex:1}.mailbox-row-main strong,.mailbox-row-main span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mailbox-row-main strong{font-size:.8rem}.mailbox-row-main span{font-size:.76rem;color:var(--color-text-muted)}.mailbox-row time{font-size:.68rem;color:var(--color-text-muted);white-space:nowrap}.mailbox-reader{padding:1.2rem;min-width:0}.mailbox-reader-head{display:flex;justify-content:space-between;gap:1rem;border-bottom:1px solid var(--color-border);padding-bottom:1rem}.mailbox-reader-head p{margin:0;color:var(--color-text-muted);font-size:.78rem}.mailbox-reader-head h3{margin:.35rem 0;font-size:1.2rem}.mailbox-reader-head small{color:var(--color-text-muted)}.mailbox-reader-actions{display:flex;gap:.4rem;align-items:flex-start}.mailbox-reader-actions select,.mailbox-reader-actions button{border:1px solid var(--color-border);border-radius:8px;padding:.5rem .6rem;background:var(--color-bg-card);color:var(--color-text-primary);font:inherit;font-size:.75rem;cursor:pointer}.mailbox-reader-actions button{color:#b91c1c}.mailbox-body{white-space:pre-wrap;overflow:auto;font:inherit;line-height:1.65;color:var(--color-text-primary);margin:1.2rem 0}.mailbox-reader-empty{height:100%;display:grid;place-content:center;text-align:center;color:var(--color-text-muted);gap:.5rem}.mailbox-reader-empty span{font-size:2.2rem}.mailbox-reader-empty strong{color:var(--color-text-primary)}.mailbox-reader-empty p{margin:0;font-size:.85rem}.mailbox-modal-backdrop{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:1rem;background:rgba(15,23,42,.55)}.mailbox-compose{width:min(600px,100%);max-height:90vh;overflow:auto;border-radius:16px;background:var(--color-bg-card);padding:1.2rem;box-shadow:0 24px 80px rgba(15,23,42,.3)}.mailbox-compose-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem}.mailbox-compose-head p{margin:0;color:var(--color-text-muted);font-size:.7rem;font-weight:800;letter-spacing:.08em}.mailbox-compose-head h2{margin:.35rem 0 0}.mailbox-compose-head button{border:0;background:transparent;font-size:1.5rem;cursor:pointer;color:var(--color-text-muted)}.mailbox-compose label{display:grid;gap:.35rem;margin:.8rem 0;font-size:.78rem;font-weight:800}.mailbox-compose textarea{resize:vertical}.mailbox-compose-actions{display:flex;justify-content:flex-end;gap:.5rem;margin-top:1rem}@media(max-width:900px){.mailbox-shell{grid-template-columns:1fr}.mailbox-sidebar{border-right:0;border-bottom:1px solid var(--color-border)}.mailbox-folders{display:flex;overflow:auto}.mailbox-folders button{white-space:nowrap}.mailbox-columns{grid-template-columns:1fr}.mailbox-list{border-right:0;max-height:340px}.mailbox-reader{border-top:1px solid var(--color-border)}}@media(max-width:640px){.mailbox-hero{align-items:flex-start;flex-direction:column}.mailbox-actions{width:100%}.mailbox-actions .mailbox-button{flex:1}.mailbox-toolbar{align-items:stretch;flex-direction:column}.mailbox-search{max-width:none}.mailbox-reader-head{flex-direction:column}.mailbox-reader-actions{flex-wrap:wrap}}`;

