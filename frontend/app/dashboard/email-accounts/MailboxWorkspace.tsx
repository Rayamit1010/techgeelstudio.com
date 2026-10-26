"use client";

import { useEffect, useState } from "react";
import { Account, Draft, Folder, Message, Summary, errorMessage, useMailboxData, useMailboxRequest } from "./mailbox-client";
import styles from "./page.module.css";

type Composition = { to: string; subject: string; body: string; reply_reference?: string; draft?: Draft };

function Composer({ account, initial, onClose, onSent }: { account: Account; initial: Composition; onClose: () => void; onSent: (warning: string) => void }) {
  const request = useMailboxRequest();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState<Draft | null>(initial.draft ?? null);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [dirty, setDirty] = useState(!initial.draft);
  const [uncertain, setUncertain] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(forReview: boolean) {
    setBusy(true); setError("");
    try {
      const response = await request(`/accounts/${account.id}/drafts${saved ? `/${saved.id}` : ""}`, {
        method: saved ? "PUT" : "POST", body: JSON.stringify({ to: form.to, subject: form.subject, body: form.body, reply_reference: saved ? undefined : form.reply_reference }),
      });
      const payload: { draft: Draft } = await response.json();
      setSaved(payload.draft); setDirty(false); setReview(forReview); setConfirmed(false);
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  async function send() {
    if (!saved || !confirmed || busy || uncertain) return;
    setBusy(true); setError("");
    try {
      const response = await request(`/accounts/${account.id}/drafts/${saved.id}/send`, {
        method: "POST", body: JSON.stringify({ confirmed: true, review_token: saved.review_token }),
      });
      const payload: { warning: string | null } = await response.json();
      onSent(payload.warning || "Message sent. Your sent draft is kept in Workspace drafts & delivery.");
    } catch (e) {
      setError(`${errorMessage(e)} Close this composer and refresh Workspace drafts & delivery to check its status.`);
      // A dropped HTTP response can hide a successful SMTP send. Require status reconciliation.
      setUncertain(true);
    } finally { setBusy(false); }
  }

  function edit(field: "to" | "subject" | "body", value: string) {
    setForm(current => ({ ...current, [field]: value })); setDirty(true);
  }

  return <section className={styles.composer} aria-label="Compose email">
    <div className={styles.row}><h2>{review ? "Review before sending" : initial.reply_reference ? "Reply" : "Compose email"}</h2>
      <button type="button" disabled={busy} onClick={() => { if (!dirty || window.confirm("Close and discard unsaved changes?")) onClose(); }}>Close</button></div>
    <p className={styles.muted}>From: {account.email}</p>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {review && saved ? <>
      <dl><dt>To</dt><dd>{saved.content.to}</dd><dt>Subject</dt><dd>{saved.content.subject}</dd></dl>
      <pre className={styles.body}>{saved.content.body}</pre>
      <label className={styles.check}><input type="checkbox" checked={confirmed} disabled={busy || uncertain} onChange={e => setConfirmed(e.target.checked)} />I reviewed the recipient and message. Send this email.</label>
      <div className={styles.row}><button disabled={busy || uncertain} onClick={() => setReview(false)}>Back to edit</button><button className={styles.primary} disabled={!confirmed || busy || uncertain} onClick={() => void send()}>{busy ? "Sending…" : "Send email"}</button></div>
    </> : <form onSubmit={e => { e.preventDefault(); void save(true); }}>
      <label>To<input required type="email" maxLength={254} value={form.to} disabled={busy} onChange={e => edit("to", e.target.value)} /></label>
      <label>Subject<input required maxLength={255} value={form.subject} disabled={busy} onChange={e => edit("subject", e.target.value)} /></label>
      <label>Message<textarea required rows={10} maxLength={50000} value={form.body} disabled={busy} onChange={e => edit("body", e.target.value)} /></label>
      <div className={styles.row}><button type="button" disabled={busy || !form.to || !form.subject || !form.body} onClick={() => void save(false)}>{!dirty && saved ? "Draft saved" : "Save draft"}</button><button className={styles.primary} disabled={busy}>{busy ? "Saving…" : "Review & send"}</button></div>
    </form>}
  </section>;
}

function Reader({ account, selected, folders, onChanged, onReply }: { account: Account; selected: Summary; folders: Folder[]; onChanged: (notice: string) => void; onReply: (message: Message) => void }) {
  const request = useMailboxRequest();
  const { data, error, loading } = useMailboxData<Message>(`/accounts/${account.id}/message?${new URLSearchParams({ reference: selected.reference })}`);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [destination, setDestination] = useState("");

  async function action(kind: "flags" | "move" | "trash") {
    if (kind === "trash" && !window.confirm("Move this message to Trash? You can restore it using Move. Nothing will be permanently deleted.")) return;
    setBusy(true); setActionError("");
    try {
      await request(`/accounts/${account.id}/${kind}`, {
        method: kind === "flags" ? "PATCH" : "POST",
        body: JSON.stringify({ reference: selected.reference, seen: !selected.seen, destination }),
      });
      onChanged(kind === "trash" ? "Moved to Trash. Open Trash and use Move to restore." : kind === "move" ? "Message moved." : "Read status updated.");
    } catch (e) { setActionError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  async function download(part: string, name: string) {
    setBusy(true); setActionError("");
    try {
      const response = await request(`/accounts/${account.id}/attachment?${new URLSearchParams({ reference: selected.reference, part })}`);
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a"); link.href = url; link.download = name; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setActionError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  return <article className={styles.reader} aria-label="Message reader" aria-busy={loading || busy}>
    {loading && <p role="status">Loading message…</p>}{error && <p role="alert" className={styles.error}>{error}</p>}
    {actionError && <p role="alert" className={styles.error}>{actionError}</p>}
    {data && <>
      <h2>{data.subject}</h2><p className={styles.muted}>From: {data.from.join(", ")}<br />To: {data.to.join(", ")}<br />{data.date}</p>
      <div className={styles.toolbar}>
        <button className={styles.primary} disabled={busy} onClick={() => onReply(data)}>Reply</button>
        <button disabled={busy} onClick={() => void action("flags")}>Mark {selected.seen ? "unread" : "read"}</button>
        <button disabled={busy} onClick={() => void action("trash")}>Move to Trash</button>
      </div>
      <div className={styles.toolbar}><label className={styles.inline}>Move / restore to<select value={destination} disabled={busy} onChange={e => setDestination(e.target.value)}><option value="">Choose folder</option>{folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label><button disabled={busy || !destination} onClick={() => void action("move")}>Move</button></div>
      <p className={styles.safety}>Safe text view · Remote images and tracking pixels are not loaded. Opening a message does not mark it read.</p>
      {data.truncated && <p role="status" className={styles.error}>Some content exceeds the preview limit. Open the full message in webmail.</p>}
      <pre className={styles.body}>{data.body || "No readable text body. See attachments or open this message in webmail."}</pre>
      {data.attachments.length > 0 && <section aria-label="Attachments"><h3>Attachments</h3><p className={styles.muted}>Download only files you trust. Maximum 10 MB per attachment.</p>{data.attachments.map(a => <button key={a.part} disabled={busy || a.bytes > 10485760} onClick={() => void download(a.part, a.name)}>{a.name} · {Math.ceil(a.bytes / 1024)} KB</button>)}</section>}
    </>}
  </article>;
}

function DraftList({ account, revision, onEdit }: { account: Account; revision: number; onEdit: (draft: Draft) => void }) {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useMailboxData<{ data: Draft[]; last_page: number }>(`/accounts/${account.id}/drafts?page=${page}`, revision);
  return <section className={styles.reader}><h2>Workspace drafts & delivery</h2><p className={styles.muted}>Encrypted drafts saved here are separate from the server’s Drafts folder. Sent and uncertain attempts remain visible.</p>
    {loading && <p role="status">Loading drafts…</p>}{error && <p role="alert" className={styles.error}>{error}</p>}
    {data?.data.length === 0 && <p>No workspace drafts yet.</p>}
    {data?.data.map(d => <article key={d.id} className={styles.draft}><strong>{d.content.subject}</strong><p>To: {d.content.to}</p><p>Status: {d.status}</p>{d.status === "draft" ? <button onClick={() => onEdit(d)}>Open draft</button> : <details><summary>View saved message</summary><pre className={styles.body}>{d.content.body}</pre></details>}{["sending", "uncertain"].includes(d.status) && <p className={styles.error}>Delivery needs checking in webmail. Do not resend automatically.</p>}</article>)}
    <div className={styles.toolbar}><button disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page}</span><button disabled={!data || page >= data.last_page} onClick={() => setPage(p => p + 1)}>Next</button></div>
  </section>;
}

function FolderView({ account, folder, folders, revision, onChanged, onReply }: { account: Account; folder: Folder; folders: Folder[]; revision: number; onChanged: (notice: string) => void; onReply: (message: Message) => void }) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Summary | null>(null);
  const { data, error, loading } = useMailboxData<{ items: Summary[]; total: number; per_page: number }>(`/accounts/${account.id}/messages?${new URLSearchParams({ folder: folder.id, search, page: String(page) })}`, revision);
  return <>
    <section className={styles.messageList} aria-label={`${folder.name} messages`}>
      <h2>{folder.name}</h2>
      <form className={styles.search} onSubmit={e => { e.preventDefault(); setSearch(query.trim()); setPage(1); setSelected(null); }}><input aria-label="Search this folder" placeholder="Search this folder…" maxLength={200} value={query} onChange={e => setQuery(e.target.value)} /><button>Search</button></form>
      {loading && <p role="status">Loading messages…</p>}{error && <p role="alert" className={styles.error}>{error}</p>}
      {data && <p className={styles.muted}>{data.total} messages · Page {page}</p>}
      {data?.items.length === 0 && <p>No messages found in this folder.</p>}
      {data?.items.map(m => <button key={m.reference} className={`${styles.message} ${!m.seen ? styles.unread : ""}`} aria-pressed={selected?.reference === m.reference} onClick={() => setSelected(m)}><span>{m.from}</span><strong>{m.subject}</strong><small>{m.seen ? "Read" : "Unread"} · {m.date ? new Date(m.date).toLocaleString() : "Unknown date"}</small></button>)}
      <div className={styles.toolbar}><button disabled={page <= 1 || loading} onClick={() => { setPage(p => p - 1); setSelected(null); }}>Previous</button><button disabled={!data || page * data.per_page >= data.total} onClick={() => { setPage(p => p + 1); setSelected(null); }}>Next</button></div>
    </section>
    {selected ? <Reader key={selected.reference} account={account} selected={selected} folders={folders} onReply={onReply} onChanged={notice => { setSelected(null); onChanged(notice); }} /> : <div className={styles.empty}>Select a message to read or reply.</div>}
  </>;
}

export default function MailboxWorkspace({ account }: { account: Account }) {
  const [revision, setRevision] = useState(0);
  const [folderId, setFolderId] = useState("INBOX");
  const [drafts, setDrafts] = useState(false);
  const [composer, setComposer] = useState<Composition | null>(null);
  const [composerKey, setComposerKey] = useState(0);
  const [notice, setNotice] = useState("");
  const { data, error, loading } = useMailboxData<{ folders: Folder[] }>(`/accounts/${account.id}/folders`, revision);
  const folders = data?.folders ?? [];
  const folder = folders.find(f => f.id === folderId) ?? folders[0];
  function compose(value: Composition) {
    if (composer && !window.confirm("Replace the open composer? Save any changes first.")) return;
    setComposer(value); setComposerKey(k => k + 1);
  }
  function changed(message: string) { setNotice(message); setRevision(r => r + 1); }
  function reply(message: Message) {
    const recipients = message.reply_to.filter(address => address.toLowerCase() !== account.email.toLowerCase());
    const to = recipients[0] || message.to.find(address => address.toLowerCase() !== account.email.toLowerCase()) || "";
    compose({ to, subject: /^re:/i.test(message.subject) ? message.subject : `Re: ${message.subject}`, body: "", reply_reference: message.reference });
  }
  return <>
    <div className={styles.toolbar}><button className={styles.primary} onClick={() => compose({ to: "", subject: "", body: "" })}>Compose</button><button onClick={() => setRevision(r => r + 1)}>Refresh mailbox</button><span className={styles.muted}>{account.email}</span></div>
    {notice && <p role="status" className={styles.notice}>{notice}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}{loading && <p role="status">Loading folders…</p>}
    <div className={styles.layout}>
      <nav className={styles.folders} aria-label="Mailbox folders"><h2>Folders</h2>{folders.map(f => <button key={f.id} aria-current={!drafts && folder?.id === f.id ? "page" : undefined} onClick={() => { setFolderId(f.id); setDrafts(false); }}>{f.name}</button>)}<hr /><button aria-current={drafts ? "page" : undefined} onClick={() => setDrafts(true)}>Workspace drafts & delivery</button><p className={styles.muted}>All selectable server folders are listed. Restore deleted mail by opening Trash and choosing Move.</p></nav>
      {drafts ? <DraftList account={account} revision={revision} onEdit={draft => compose({ ...draft.content, draft })} /> : folder && <FolderView key={`${folder.id}:${revision}`} account={account} folder={folder} folders={folders} revision={revision} onChanged={changed} onReply={reply} />}
    </div>
    {composer && <Composer key={composerKey} account={account} initial={composer} onClose={() => { setComposer(null); setRevision(r => r + 1); }} onSent={message => { setComposer(null); changed(message); }} />}
  </>;
}
