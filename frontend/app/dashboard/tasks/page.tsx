"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";

const B = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// ── Types ─────────────────────────────────────────────────────────────────────
type TaskStatus   = "todo" | "in_progress" | "review" | "done";
type TaskPriority = "urgent" | "high" | "normal" | "low";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  assignee: string | null;
  client_name: string | null;
  lead_id: number | null;
  created_at: string;
}

interface Lead { id: number; name: string; email: string | null; }

// ── Config ────────────────────────────────────────────────────────────────────
const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; next: TaskStatus | null; prev: TaskStatus | null }> = {
  todo:        { label: "To Do",       color: "#475569", bg: "rgba(139,139,174,.15)", next: "in_progress", prev: null         },
  in_progress: { label: "In Progress", color: "#4338CA", bg: "rgba(67,56,202,.15)",  next: "review",      prev: "todo"        },
  review:      { label: "Review",      color: "#FFB800", bg: "rgba(255,184,0,.15)",   next: "done",        prev: "in_progress" },
  done:        { label: "Done",        color: "#2563EB", bg: "rgba(37,99,235,.15)",  next: null,          prev: "review"      },
};

const PRIORITY_CFG: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  urgent: { label: "Urgent", color: "#7C3AED", bg: "rgba(124,58,237,.15)"  },
  high:   { label: "High",   color: "#4338CA", bg: "rgba(67,56,202,.15)" },
  normal: { label: "Normal", color: "#FFB800", bg: "rgba(255,184,0,.15)"  },
  low:    { label: "Low",    color: "#475569", bg: "rgba(139,139,174,.15)" },
};

const COLUMNS: TaskStatus[] = ["todo", "in_progress", "review", "done"];

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const isOverdue = (due: string | null, status: TaskStatus) =>
  !!due && status !== "done" && new Date(due) < new Date(new Date().toDateString());

const isDueToday = (due: string | null) =>
  !!due && new Date(due).toDateString() === new Date().toDateString();

// ── Form state ────────────────────────────────────────────────────────────────
interface CreateForm {
  title: string; description: string; status: TaskStatus; priority: TaskPriority;
  leadId: string; clientName: string; dueDate: string; assignee: string;
}
const blankForm = (): CreateForm => ({
  title: "", description: "", status: "todo", priority: "normal",
  leadId: "", clientName: "", dueDate: "", assignee: "",
});

// ── TaskCard sub-component ────────────────────────────────────────────────────
function TaskCard({ task, active, onClick, onMove }: {
  task: Task; active: boolean;
  onClick: () => void;
  onMove: (id: number, status: TaskStatus) => void;
}) {
  const pcfg = STATUS_CFG[task.status];
  const over = isOverdue(task.due_date, task.status);
  const today = isDueToday(task.due_date);
  const pr = PRIORITY_CFG[task.priority];

  return (
    <div className={`task-card ${active ? "active" : ""}`} onClick={onClick}>
      <div className="task-card__top">
        <span className="task-priority-dot" style={{ background: pr.color }} title={pr.label} />
        <span className="task-card__title">{task.title}</span>
      </div>
      {task.client_name && (
        <div className="task-card__meta task-card__client">👤 {task.client_name}</div>
      )}
      {task.due_date && (
        <div className={`task-card__meta task-card__due ${over ? "overdue" : today ? "today" : ""}`}>
          {over ? "⚠" : "📅"} {over ? "Overdue · " : today ? "Today · " : ""}{fmtDate(task.due_date)}
        </div>
      )}
      {task.assignee && (
        <div className="task-card__meta task-card__assignee">→ {task.assignee}</div>
      )}
      {/* Move arrows */}
      <div className="task-card__arrows" onClick={e => e.stopPropagation()}>
        {pcfg.prev && (
          <button
            className="task-arrow task-arrow--prev"
            title={`Move to ${STATUS_CFG[pcfg.prev].label}`}
            onClick={() => onMove(task.id, pcfg.prev!)}
          >←</button>
        )}
        {pcfg.next && (
          <button
            className="task-arrow task-arrow--next"
            title={`Move to ${STATUS_CFG[pcfg.next].label}`}
            onClick={() => onMove(task.id, pcfg.next!)}
          >→</button>
        )}
      </div>
    </div>
  );
}

// ── Detail panel ──────────────────────────────────────────────────────────────
function TaskPanel({ task, onClose, onStatusChange, onDelete, onUpdate }: {
  task: Task;
  onClose: () => void;
  onStatusChange: (id: number, status: TaskStatus) => void;
  onDelete: (id: number) => void;
  onUpdate: (id: number, patch: Partial<Task>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: task.title, description: task.description || "", assignee: task.assignee || "", dueDate: task.due_date || "", priority: task.priority });
  const [confirmDel, setConfirmDel] = useState(false);

  const scfg = STATUS_CFG[task.status];
  const pcfg = PRIORITY_CFG[task.priority];
  const over = isOverdue(task.due_date, task.status);

  const handleSave = () => {
    onUpdate(task.id, {
      title: draft.title, description: draft.description || null,
      assignee: draft.assignee || null, due_date: draft.dueDate || null, priority: draft.priority,
    });
    setEditing(false);
  };

  return (
    <div className="task-panel">
      <div className="task-panel__head">
        <div style={{ display: "flex", alignItems: "center", gap: ".625rem", minWidth: 0, flex: 1 }}>
          <span className="task-priority-dot" style={{ background: pcfg.color, flexShrink: 0 }} />
          <span className="task-panel__title">{task.title}</span>
        </div>
        <div style={{ display: "flex", gap: ".4rem", flexShrink: 0 }}>
          <button className="panel-icon-btn" title="Edit" onClick={() => setEditing(v => !v)}>✏</button>
          <button className="panel-icon-btn" title="Close" onClick={onClose}>✕</button>
        </div>
      </div>

      <div className="task-panel__body">
        {/* Status + priority */}
        <div className="task-panel__badges">
          <span className="status-pill" style={{ color: scfg.color, background: scfg.bg }}>{scfg.label}</span>
          <span className="status-pill" style={{ color: pcfg.color, background: pcfg.bg }}>{pcfg.label}</span>
          {over && <span className="status-pill" style={{ color: "#7C3AED", background: "rgba(124,58,237,.12)" }}>Overdue</span>}
        </div>

        {/* Edit mode */}
        {editing ? (
          <div className="task-edit-form">
            <div className="task-form-field">
              <label>Title</label>
              <input className="task-input" value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} />
            </div>
            <div className="task-form-field">
              <label>Description</label>
              <textarea className="task-textarea" rows={3} value={draft.description} onChange={e => setDraft(d => ({ ...d, description: e.target.value }))} />
            </div>
            <div className="task-form-row--2">
              <div className="task-form-field">
                <label>Priority</label>
                <select className="task-select" value={draft.priority} onChange={e => setDraft(d => ({ ...d, priority: e.target.value as TaskPriority }))}>
                  {(Object.keys(PRIORITY_CFG) as TaskPriority[]).map(p => <option key={p} value={p}>{PRIORITY_CFG[p].label}</option>)}
                </select>
              </div>
              <div className="task-form-field">
                <label>Due Date</label>
                <input type="date" className="task-input" value={draft.dueDate} onChange={e => setDraft(d => ({ ...d, dueDate: e.target.value }))} />
              </div>
              <div className="task-form-field" style={{ gridColumn: "1 / -1" }}>
                <label>Assignee</label>
                <input className="task-input" placeholder="Name or @handle" value={draft.assignee} onChange={e => setDraft(d => ({ ...d, assignee: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "flex-end" }}>
              <button className="task-btn task-btn--ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ fontSize: ".8rem", padding: ".45rem .875rem" }} onClick={handleSave}>Save</button>
            </div>
          </div>
        ) : (
          <>
            {/* Meta */}
            <div className="task-panel__meta">
              {task.due_date && (
                <div className="task-meta-row">
                  <span className="task-meta-label">Due</span>
                  <span style={{ color: over ? "#7C3AED" : "var(--color-text-primary)" }}>
                    {fmtDate(task.due_date)}
                  </span>
                </div>
              )}
              {task.client_name && (
                <div className="task-meta-row">
                  <span className="task-meta-label">Client</span>
                  <span>{task.client_name}</span>
                </div>
              )}
              {task.assignee && (
                <div className="task-meta-row">
                  <span className="task-meta-label">Assignee</span>
                  <span>{task.assignee}</span>
                </div>
              )}
              <div className="task-meta-row">
                <span className="task-meta-label">Created</span>
                <span>{fmtDate(task.created_at)}</span>
              </div>
            </div>

            {/* Description */}
            {task.description && (
              <div className="task-panel__desc-box">
                <div className="task-panel__desc-label">Notes</div>
                <p className="task-panel__desc-text">{task.description}</p>
              </div>
            )}
          </>
        )}

        {/* Move to column */}
        {!editing && (
          <div>
            <div className="task-section-label">Move to</div>
            <div className="task-move-btns">
              {COLUMNS.filter(s => s !== task.status).map(s => {
                const c = STATUS_CFG[s];
                return (
                  <button
                    key={s}
                    className="task-move-btn"
                    style={{ color: c.color, borderColor: `${c.color}40` }}
                    onClick={() => onStatusChange(task.id, s)}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Delete */}
        {!editing && (
          <div className="task-panel__danger">
            {!confirmDel ? (
              <button className="task-delete-btn" onClick={() => setConfirmDel(true)}>🗑 Delete Task</button>
            ) : (
              <div style={{ display: "flex", gap: ".5rem", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: ".78rem", color: "#7C3AED" }}>Delete this task?</span>
                <button className="prop-del-yes" onClick={() => { setConfirmDel(false); onDelete(task.id); }}>Yes, delete</button>
                <button className="prop-del-no" onClick={() => setConfirmDel(false)}>Cancel</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function TasksPage() {
  const { token } = useAuth() as { token: string };
  const [tasks,    setTasks]    = useState<Task[]>([]);
  const [leads,    setLeads]    = useState<Lead[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [view,     setView]     = useState<"board" | "list">("board");
  const [selected, setSelected] = useState<Task | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form,     setForm]     = useState<CreateForm>(blankForm());
  const [creating, setCreating] = useState(false);
  const [filterPri, setFilterPri] = useState<"all" | TaskPriority>("all");
  const [search,   setSearch]   = useState("");
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3200);
  };

  // ── Load ───────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const h = { Authorization: `Bearer ${token}` };
    const [tasksRes, leadsRes] = await Promise.allSettled([
      fetch(`${B}/api/dashboard/tasks`, { headers: h }).then(r => r.json()),
      fetch(`${B}/api/dashboard/leads?limit=100`, { headers: h }).then(r => r.json()),
    ]);
    if (tasksRes.status === "fulfilled") {
      const d = tasksRes.value;
      setTasks(Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : []);
    }
    if (leadsRes.status === "fulfilled") {
      const d = leadsRes.value;
      setLeads(Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : []);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => { load(); }, [load]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total      = tasks.length;
    const todo       = tasks.filter(t => t.status === "todo").length;
    const inProgress = tasks.filter(t => t.status === "in_progress").length;
    const overdue    = tasks.filter(t => isOverdue(t.due_date, t.status)).length;
    const dueToday   = tasks.filter(t => isDueToday(t.due_date) && t.status !== "done").length;
    const doneWeek   = tasks.filter(t => {
      if (t.status !== "done") return false;
      // eslint-disable-next-line react-hooks/purity
      const d = Date.now() - new Date(t.created_at).getTime();
      return d < 7 * 86400000;
    }).length;
    return { total, todo, inProgress, overdue, dueToday, doneWeek };
  }, [tasks]);

  // ── Filtered tasks ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => tasks.filter(t => {
    if (filterPri !== "all" && t.priority !== filterPri) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !(t.client_name || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [tasks, filterPri, search]);

  const byStatus = (s: TaskStatus) => filtered.filter(t => t.status === s);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const patchTask = useCallback(async (id: number, patch: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
    setSelected(prev => prev?.id === id ? { ...prev, ...patch } : prev);
    try {
      const res = await fetch(`${B}/api/dashboard/tasks/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      // An optimistic update needs a rollback. Without one a rejected change
      // stays on screen indefinitely and looks saved.
      if (!res.ok) {
        showToast("Couldn't save that change - reloading", false);
        load();
        return;
      }
    } catch { /* optimistic already applied */ }
  }, [token]);

  const handleStatusChange = (id: number, status: TaskStatus) => {
    patchTask(id, { status });
    showToast(`Moved to ${STATUS_CFG[status].label}`);
  };

  const handleUpdate = (id: number, patch: Partial<Task>) => {
    patchTask(id, patch);
    showToast("Task updated");
  };

  const handleDelete = async (id: number) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (selected?.id === id) setSelected(null);
    showToast("Task deleted", false);
    try {
      const res = await fetch(`${B}/api/dashboard/tasks/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      // A task still in the database must not stay hidden from the board.
      if (!res.ok) {
        showToast("Couldn't delete that task - reloading", false);
        load();
        return;
      }
    } catch { /* optimistic */ }
  };

  const handleCreate = async () => {
    if (!form.title.trim()) { showToast("Title is required", false); return; }
    setCreating(true);
    const lead = leads.find(l => l.id === Number(form.leadId));
    const body = {
      title: form.title, description: form.description || null,
      status: form.status, priority: form.priority,
      due_date: form.dueDate || null, assignee: form.assignee || null,
      lead_id: form.leadId ? Number(form.leadId) : null,
      client_name: lead?.name || form.clientName || null,
    };
    try {
      const res  = await fetch(`${B}/api/dashboard/tasks`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      // A failed create used to fall through to a phantom row with a Date.now() id.
      if (!res.ok) { showToast("Couldn't create that task", false); return; }
      const data = await res.json();
      const newT: Task = data.data ?? data ?? { ...body, id: Date.now(), created_at: new Date().toISOString() };
      setTasks(prev => [newT, ...prev]);
    } catch {
      const newT: Task = { ...body, id: Date.now(), created_at: new Date().toISOString() };
      setTasks(prev => [newT, ...prev]);
    }
    setForm(blankForm());
    setShowCreate(false);
    showToast("Task created");
    setCreating(false);
  };

  const selectLead = (leadId: string) => {
    const l = leads.find(x => x.id === Number(leadId));
    setForm(f => ({ ...f, leadId, clientName: l?.name || "" }));
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="tasks-page">

      {toast && (
        <div className={`tasks-toast ${toast.ok ? "tasks-toast--ok" : "tasks-toast--err"}`}>
          {toast.ok ? "✓" : "✗"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="tasks-header">
        <div>
          <h1 className="tasks-title">Tasks & Projects</h1>
          <p className="tasks-sub">Track work across client projects, campaigns, and deliverables</p>
        </div>
        <div style={{ display: "flex", gap: ".75rem", alignItems: "center", flexWrap: "wrap" }}>
          {/* View toggle */}
          <div className="view-toggle">
            <button className={`view-btn ${view === "board" ? "active" : ""}`} onClick={() => setView("board")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="18" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>
              </svg>
              Board
            </button>
            <button className={`view-btn ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
              </svg>
              List
            </button>
          </div>
          <button className="btn btn-primary tasks-new-btn" onClick={() => { setForm(blankForm()); setShowCreate(true); }}>
            + New Task
          </button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="tasks-stats">
        {[
          { label: "Total Tasks",    value: stats.total,      color: "#0F172A"  },
          { label: "To Do",          value: stats.todo,       color: "#475569"  },
          { label: "In Progress",    value: stats.inProgress, color: "#4338CA"  },
          { label: "Due Today",      value: stats.dueToday,   color: "#FFB800"  },
          { label: "Overdue",        value: stats.overdue,    color: "#7C3AED"  },
          { label: "Done This Week", value: stats.doneWeek,   color: "#2563EB"  },
        ].map(s => (
          <div key={s.label} className="tasks-stat-card">
            <div className="tasks-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="tasks-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="tasks-toolbar">
        <div className="tasks-search-wrap">
          <svg className="tasks-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="tasks-search"
            placeholder="Search tasks or clients…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tasks-priority-filter">
          {(["all", "urgent", "high", "normal", "low"] as const).map(p => (
            <button
              key={p}
              className={`priority-chip ${filterPri === p ? "active" : ""}`}
              style={filterPri === p && p !== "all" ? { color: PRIORITY_CFG[p]?.color, borderColor: PRIORITY_CFG[p]?.color + "60", background: PRIORITY_CFG[p]?.bg } : {}}
              onClick={() => setFilterPri(p)}
            >
              {p === "all" ? "All" : PRIORITY_CFG[p].label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
          <div className="spinner" />
        </div>
      ) : (
        <div className={`tasks-main ${selected ? "has-panel" : ""}`}>

          {/* Board view */}
          {view === "board" && (
            <div className="board">
              {COLUMNS.map(status => {
                const cfg   = STATUS_CFG[status];
                const cards = byStatus(status);
                return (
                  <div key={status} className="board-col">
                    <div className="board-col__head" style={{ borderColor: cfg.color }}>
                      <span className="board-col__label" style={{ color: cfg.color }}>{cfg.label}</span>
                      <span className="board-col__count">{cards.length}</span>
                    </div>
                    <div className="board-col__cards">
                      {cards.length === 0 ? (
                        <div className="board-col__empty">No tasks here</div>
                      ) : (
                        cards.map(task => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            active={selected?.id === task.id}
                            onClick={() => setSelected(prev => prev?.id === task.id ? null : task)}
                            onMove={handleStatusChange}
                          />
                        ))
                      )}
                    </div>
                    <button
                      className="board-col__add"
                      onClick={() => { setForm({ ...blankForm(), status }); setShowCreate(true); }}
                    >
                      + Add task
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* List view */}
          {view === "list" && (
            <div className="tasks-list">
              {filtered.length === 0 ? (
                <div className="tasks-empty">
                  <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>✅</div>
                  <div style={{ fontWeight: 700, color: "var(--color-text-primary)", marginBottom: ".5rem" }}>No tasks found</div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: ".875rem" }}>
                    {search || filterPri !== "all" ? "Try clearing your filters." : "Create your first task to get started."}
                  </div>
                </div>
              ) : (
                <>
                  <div className="tasks-list__head">
                    <span>Priority</span><span>Title</span><span>Client</span>
                    <span>Status</span><span>Due</span><span>Assignee</span>
                  </div>
                  {filtered.map(task => {
                    const pcfg = PRIORITY_CFG[task.priority];
                    const scfg = STATUS_CFG[task.status];
                    const over = isOverdue(task.due_date, task.status);
                    return (
                      <div
                        key={task.id}
                        className={`tasks-list__row ${selected?.id === task.id ? "active" : ""}`}
                        onClick={() => setSelected(prev => prev?.id === task.id ? null : task)}
                      >
                        <div>
                          <span className="status-pill" style={{ color: pcfg.color, background: pcfg.bg, fontSize: ".68rem" }}>
                            {pcfg.label}
                          </span>
                        </div>
                        <div className="tasks-list__title">{task.title}</div>
                        <div className="tasks-list__muted">{task.client_name || "—"}</div>
                        <div>
                          <span className="status-pill" style={{ color: scfg.color, background: scfg.bg, fontSize: ".68rem" }}>
                            {scfg.label}
                          </span>
                        </div>
                        <div className={`tasks-list__due ${over ? "overdue" : ""}`}>
                          {task.due_date ? fmtDate(task.due_date) : "—"}
                        </div>
                        <div className="tasks-list__muted">{task.assignee || "—"}</div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {/* Detail panel */}
          {selected && (
            <TaskPanel
              task={selected}
              onClose={() => setSelected(null)}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          )}
        </div>
      )}

      {/* ── Create modal ── */}
      {showCreate && (
        <div
          className="task-modal-backdrop"
          onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="task-modal">
            <div className="task-modal__head">
              <h2 className="task-modal__title">New Task</h2>
              <button className="panel-icon-btn" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <div className="task-modal__body">

              <div className="task-form-field">
                <label>Title *</label>
                <input
                  className="task-input"
                  placeholder="e.g. Write SEO blog post for Rahul's campaign"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  autoFocus
                />
              </div>

              <div className="task-form-field">
                <label>Description</label>
                <textarea
                  className="task-textarea"
                  rows={3}
                  placeholder="Optional details, links, or instructions…"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              <div className="task-form-row--3">
                <div className="task-form-field">
                  <label>Status</label>
                  <select className="task-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as TaskStatus }))}>
                    {COLUMNS.map(s => <option key={s} value={s}>{STATUS_CFG[s].label}</option>)}
                  </select>
                </div>
                <div className="task-form-field">
                  <label>Priority</label>
                  <select className="task-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))}>
                    {(Object.keys(PRIORITY_CFG) as TaskPriority[]).map(p => <option key={p} value={p}>{PRIORITY_CFG[p].label}</option>)}
                  </select>
                </div>
                <div className="task-form-field">
                  <label>Due Date</label>
                  <input type="date" className="task-input" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                </div>
              </div>

              <div className="task-form-row--2">
                <div className="task-form-field">
                  <label>Link to Lead / Client</label>
                  <select className="task-select" value={form.leadId} onChange={e => selectLead(e.target.value)}>
                    <option value="">— Select lead (optional) —</option>
                    {leads.map(l => <option key={l.id} value={l.id}>{l.name}{l.email ? ` · ${l.email}` : ""}</option>)}
                  </select>
                </div>
                <div className="task-form-field">
                  <label>Assignee</label>
                  <input className="task-input" placeholder="Name or @handle" value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))} />
                </div>
              </div>

            </div>
            <div className="task-modal__footer">
              <button className="task-btn task-btn--ghost" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={creating}>
                {creating ? "Creating…" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Styles ── */}
      <style>{`
        /* Page */
        .tasks-page { max-width: 1400px; margin: 0 auto; position: relative; }

        /* Toast */
        .tasks-toast {
          position: fixed; top: 80px; right: 24px; z-index: 9999;
          padding: .75rem 1.25rem; border-radius: 10px; font-size: .875rem; font-weight: 600;
          display: flex; align-items: center; gap: .5rem;
          animation: toastIn .2s ease; box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        .tasks-toast--ok  { background: rgba(37,99,235,.12); border: 1px solid rgba(37,99,235,.3); color: #2563EB; }
        .tasks-toast--err { background: rgba(124,58,237,.12); border: 1px solid rgba(124,58,237,.3); color: #7C3AED; }
        @keyframes toastIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }

        /* Header */
        .tasks-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .tasks-title { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 .25rem; }
        .tasks-sub { color: var(--color-text-muted); font-size: .875rem; margin: 0; }
        .tasks-new-btn { white-space: nowrap; }

        /* View toggle */
        .view-toggle { display: flex; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 8px; overflow: hidden; }
        .view-btn { display: flex; align-items: center; gap: .4rem; background: transparent; border: none; padding: .4rem .875rem; font-size: .8rem; font-weight: 500; color: var(--color-text-muted); cursor: pointer; transition: all .15s; }
        .view-btn.active { background: rgba(37,99,235,.1); color: #2563EB; }
        .view-btn:hover:not(.active) { color: var(--color-text-primary); }

        /* Stats */
        .tasks-stats { display: grid; grid-template-columns: repeat(6,1fr); gap: 1rem; margin-bottom: 1.25rem; }
        .tasks-stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1rem; text-align: center; }
        .tasks-stat-value { font-size: 1.5rem; font-weight: 800; margin-bottom: .2rem; line-height: 1; }
        .tasks-stat-label { font-size: .65rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .06em; }

        /* Toolbar */
        .tasks-toolbar { display: flex; gap: .75rem; margin-bottom: 1.25rem; flex-wrap: wrap; align-items: center; }
        .tasks-search-wrap { position: relative; flex: 1; min-width: 180px; max-width: 280px; }
        .tasks-search-icon { position: absolute; left: .75rem; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); pointer-events: none; }
        .tasks-search { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 8px; padding: .5rem .875rem .5rem 2.25rem; color: var(--color-text-primary); font-size: .85rem; outline: none; width: 100%; box-sizing: border-box; transition: border .2s; }
        .tasks-search:focus { border-color: rgba(37,99,235,.4); }
        .tasks-priority-filter { display: flex; gap: .35rem; flex-wrap: wrap; }
        .priority-chip { background: transparent; border: 1px solid var(--color-border); border-radius: 100px; padding: .3rem .75rem; font-size: .75rem; font-weight: 500; color: var(--color-text-muted); cursor: pointer; transition: all .15s; }
        .priority-chip:hover { color: var(--color-text-primary); border-color: rgba(15, 23, 42, .2); }
        .priority-chip.active { border-color: rgba(37,99,235,.4); color: #2563EB; background: rgba(37,99,235,.08); }

        /* Main layout */
        .tasks-main { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        .tasks-main.has-panel { grid-template-columns: 1fr 360px; }

        /* ─ Board ─ */
        .board { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; min-height: 400px; }
        .board-col { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; display: flex; flex-direction: column; overflow: hidden; }
        .board-col__head { display: flex; align-items: center; justify-content: space-between; padding: .875rem 1rem; border-bottom: 2px solid; }
        .board-col__label { font-size: .75rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
        .board-col__count { font-size: .7rem; font-weight: 700; color: var(--color-text-muted); background: rgba(15, 23, 42, .06); border-radius: 100px; padding: 1px 8px; }
        .board-col__cards { flex: 1; padding: .75rem; display: flex; flex-direction: column; gap: .5rem; overflow-y: auto; }
        .board-col__empty { text-align: center; color: var(--color-text-muted); font-size: .8rem; padding: 2rem .5rem; }
        .board-col__add { margin: .5rem; background: transparent; border: 1px dashed var(--color-border); border-radius: 8px; padding: .5rem; color: var(--color-text-muted); font-size: .78rem; cursor: pointer; transition: all .15s; }
        .board-col__add:hover { border-color: rgba(37,99,235,.4); color: #2563EB; }

        /* Task card */
        .task-card { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 10px; padding: .875rem; cursor: pointer; transition: all .15s; display: flex; flex-direction: column; gap: .4rem; position: relative; }
        .task-card:hover { border-color: rgba(67,56,202,.35); box-shadow: 0 4px 16px rgba(0,0,0,.2); }
        .task-card.active { border-color: #2563EB; background: rgba(37,99,235,.04); }
        .task-card__top { display: flex; align-items: flex-start; gap: .5rem; }
        .task-priority-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
        .task-card__title { font-size: .83rem; font-weight: 600; color: var(--color-text-primary); line-height: 1.4; }
        .task-card__meta { font-size: .72rem; color: var(--color-text-muted); padding-left: 1.25rem; }
        .task-card__due.overdue { color: #7C3AED; }
        .task-card__due.today   { color: #FFB800; }
        .task-card__arrows { display: flex; gap: .35rem; justify-content: flex-end; margin-top: .25rem; }
        .task-arrow { background: rgba(15, 23, 42, .05); border: 1px solid var(--color-border); border-radius: 6px; padding: 2px 8px; color: var(--color-text-muted); font-size: .75rem; cursor: pointer; transition: all .15s; line-height: 1.4; }
        .task-arrow:hover { background: rgba(15, 23, 42, .1); color: var(--color-text-primary); }
        .task-arrow--next:hover { border-color: rgba(37,99,235,.4); color: #2563EB; }
        .task-arrow--prev:hover { border-color: rgba(67,56,202,.4); color: #9B6FFF; }

        /* ─ List view ─ */
        .tasks-list { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; overflow: hidden; }
        .tasks-list__head {
          display: grid; grid-template-columns: 100px 2fr 1fr 110px 90px 1fr;
          gap: .5rem; padding: .75rem 1.25rem;
          font-size: .68rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
          color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
        }
        .tasks-list__row {
          display: grid; grid-template-columns: 100px 2fr 1fr 110px 90px 1fr;
          gap: .5rem; padding: .875rem 1.25rem; align-items: center;
          border-bottom: 1px solid var(--color-border); cursor: pointer; transition: background .15s;
        }
        .tasks-list__row:last-child { border-bottom: none; }
        .tasks-list__row:hover { background: rgba(15, 23, 42, .03); }
        .tasks-list__row.active { background: rgba(37,99,235,.05); border-left: 3px solid #2563EB; padding-left: calc(1.25rem - 3px); }
        .tasks-list__title { font-size: .875rem; font-weight: 600; color: var(--color-text-primary); }
        .tasks-list__muted { font-size: .8rem; color: var(--color-text-muted); }
        .tasks-list__due { font-size: .8rem; color: var(--color-text-secondary); }
        .tasks-list__due.overdue { color: #7C3AED; font-weight: 600; }
        .tasks-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; text-align: center; }

        .status-pill { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 100px; font-size: .72rem; font-weight: 700; white-space: nowrap; }

        /* ─ Detail panel ─ */
        .task-panel { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; display: flex; flex-direction: column; overflow: hidden; position: sticky; top: 80px; height: fit-content; max-height: calc(100vh - 120px); }
        .task-panel__head { display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem; padding: 1.25rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .task-panel__title { font-size: .95rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; }
        .panel-icon-btn { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; font-size: .9rem; padding: .25rem .4rem; border-radius: 6px; display: flex; align-items: center; }
        .panel-icon-btn:hover { color: var(--color-text-primary); background: rgba(15, 23, 42, .06); }
        .task-panel__body { overflow-y: auto; padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; flex: 1; }
        .task-panel__badges { display: flex; gap: .4rem; flex-wrap: wrap; }

        .task-panel__meta { display: flex; flex-direction: column; gap: .5rem; }
        .task-meta-row { display: flex; align-items: center; gap: .75rem; font-size: .82rem; color: var(--color-text-primary); }
        .task-meta-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); min-width: 64px; }

        .task-panel__desc-box { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: .875rem; }
        .task-panel__desc-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .5rem; }
        .task-panel__desc-text  { font-size: .83rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }

        .task-section-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .6rem; }
        .task-move-btns { display: flex; gap: .5rem; flex-wrap: wrap; }
        .task-move-btn { font-size: .75rem; font-weight: 600; padding: .4rem .75rem; border-radius: 8px; border: 1px solid; cursor: pointer; background: transparent; transition: all .15s; }
        .task-move-btn:hover { opacity: .8; filter: brightness(1.2); }

        .task-panel__danger { padding-top: .5rem; border-top: 1px solid var(--color-border); }
        .task-delete-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .task-delete-btn:hover { color: #7C3AED; border-color: rgba(124,58,237,.3); }
        .prop-del-yes { font-size: .75rem; font-weight: 700; padding: .35rem .75rem; border-radius: 8px; background: rgba(124,58,237,.12); color: #7C3AED; border: 1px solid rgba(124,58,237,.3); cursor: pointer; transition: all .15s; }
        .prop-del-yes:hover { background: rgba(124,58,237,.2); }
        .prop-del-no  { font-size: .75rem; padding: .35rem .75rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-del-no:hover { color: var(--color-text-primary); }

        /* Edit form inside panel */
        .task-edit-form { display: flex; flex-direction: column; gap: .875rem; }

        /* Modal */
        .task-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
        .task-modal { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 16px; width: 100%; max-width: 640px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 80px rgba(0,0,0,.6); }
        .task-modal__head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .task-modal__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .task-modal__body { overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }
        .task-modal__footer { padding: 1rem 1.5rem; border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: flex-end; gap: .75rem; flex-shrink: 0; }

        /* Form elements */
        .task-form-field { display: flex; flex-direction: column; gap: .4rem; }
        .task-form-field label { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); }
        .task-input, .task-select, .task-textarea {
          background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px;
          padding: .65rem .875rem; color: var(--color-text-primary); font-size: .875rem;
          outline: none; transition: border .2s; width: 100%; box-sizing: border-box; font-family: inherit;
        }
        .task-input:focus, .task-select:focus, .task-textarea:focus { border-color: rgba(37,99,235,.5); }
        .task-textarea { resize: vertical; }
        .task-select { cursor: pointer; }
        .task-form-row--2 { display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; }
        .task-form-row--3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: .875rem; }
        .task-btn { padding: .5rem .875rem; border-radius: 8px; font-size: .875rem; font-weight: 600; cursor: pointer; transition: all .15s; }
        .task-btn--ghost { background: transparent; border: 1px solid var(--color-border); color: var(--color-text-secondary); }
        .task-btn--ghost:hover { border-color: rgba(15, 23, 42, .2); color: var(--color-text-primary); }

        /* Responsive */
        @media(max-width: 1200px) { .tasks-stats { grid-template-columns: repeat(3,1fr); } }
        @media(max-width: 1100px) { .board { grid-template-columns: repeat(2,1fr); } .tasks-main.has-panel { grid-template-columns: 1fr 320px; } }
        @media(max-width: 960px) {
          .tasks-main.has-panel { grid-template-columns: 1fr; }
          .task-panel { position: fixed; inset: 0; top: 60px; border-radius: 0; z-index: 200; max-height: calc(100% - 60px); }
        }
        @media(max-width: 768px) {
          .board { grid-template-columns: 1fr; }
          .tasks-stats { grid-template-columns: repeat(2,1fr); }
          .tasks-list__head, .tasks-list__row { grid-template-columns: 90px 2fr 90px 80px; }
          .tasks-list__head span:nth-child(3), .tasks-list__row > div:nth-child(3),
          .tasks-list__head span:nth-child(6), .tasks-list__row > div:nth-child(6) { display: none; }
          .task-form-row--3 { grid-template-columns: 1fr 1fr; }
        }
        @media(max-width: 540px) {
          .tasks-stats { grid-template-columns: repeat(2,1fr); }
          .task-form-row--2, .task-form-row--3 { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
