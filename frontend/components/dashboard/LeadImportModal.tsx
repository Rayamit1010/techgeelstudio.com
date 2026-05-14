"use client";
import { useRef, useState, useCallback } from "react";

// ─── Lead field targets ───────────────────────────────────────────────────────
const LEAD_FIELDS = [
  { value: "", label: "— skip —" },
  { value: "name", label: "Full Name *" },
  { value: "email", label: "Email *" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
  { value: "service_interest", label: "Service Interest" },
  { value: "budget_range", label: "Budget Range" },
  { value: "message", label: "Message / Notes" },
];

// Auto-map a CSV header to a lead field based on common names
function autoMap(header: string): string {
  const l = header.toLowerCase();
  if (/\bname\b/.test(l) || l === "full name" || l === "fullname" || l === "contact") return "name";
  if (/\bemail\b/.test(l) || l === "e-mail" || l === "mail") return "email";
  if (/\bphone\b/.test(l) || /\bmobile\b/.test(l) || /\bcell\b/.test(l) || /\btel\b/.test(l)) return "phone";
  if (/\bcompan(y|ies)\b/.test(l) || /\bbusiness\b/.test(l) || /\borganiz/.test(l)) return "company";
  if (/\bservice\b/.test(l) || /\binterest\b/.test(l) || /\bcategor/.test(l)) return "service_interest";
  if (/\bbudget\b/.test(l) || /\bpric/.test(l)) return "budget_range";
  if (/\bmessage\b/.test(l) || /\bnote\b/.test(l) || /\bremarks\b/.test(l) || /\bcomment\b/.test(l)) return "message";
  return "";
}

// Split a CSV line respecting quoted fields
function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = "", inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQ = !inQ; }
    else if (ch === "," && !inQ) { result.push(cur.trim()); cur = ""; }
    else { cur += ch; }
  }
  result.push(cur.trim());
  return result;
}

// Parse raw CSV text → headers + rows
function parseCsvText(raw: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = raw.trim().split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = splitCsvLine(lines[0]).map((h) => h.replace(/^"|"$/g, "").trim());
  const rows = lines.slice(1).map((line) => {
    const vals = splitCsvLine(line).map((v) => v.replace(/^"|"$/g, "").trim());
    return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? ""]));
  });
  return { headers, rows };
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface LeadImportModalProps {
  open: boolean;
  onClose: () => void;
  token: string | null;
  backendUrl: string;
  onSuccess: (count: number) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function LeadImportModal({ open, onClose, token, backendUrl, onSuccess }: LeadImportModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"upload" | "map" | "importing" | "done">("upload");
  const [csvText, setCsvText] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [allRows, setAllRows] = useState<Record<string, string>[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [colMap, setColMap] = useState<Record<string, string>>({});
  const [dragOver, setDragOver] = useState(false);
  const [parseError, setParseError] = useState("");
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [result, setResult] = useState({ ok: 0, fail: 0 });

  const reset = () => {
    setStep("upload"); setCsvText(""); setHeaders([]); setAllRows([]);
    setPreviewRows([]); setColMap({}); setDragOver(false); setParseError("");
    setProgress({ current: 0, total: 0 }); setResult({ ok: 0, fail: 0 });
  };

  const handleClose = () => { reset(); onClose(); };

  const handleCsvReady = useCallback((raw: string) => {
    setCsvText(raw);
    const { headers: h, rows } = parseCsvText(raw);
    if (h.length === 0 || rows.length === 0) {
      setParseError("Could not parse CSV — ensure it has a header row and at least one data row.");
      return;
    }
    setParseError("");
    setHeaders(h);
    setAllRows(rows);
    setPreviewRows(rows.slice(0, 5));
    const auto: Record<string, string> = {};
    h.forEach((header) => { auto[header] = autoMap(header); });
    setColMap(auto);
    setStep("map");
  }, []);

  // File picker / drag-drop
  const handleFile = (file: File) => {
    if (!file.name.endsWith(".csv") && !file.name.endsWith(".txt")) {
      setParseError("Please upload a .csv file."); return;
    }
    const reader = new FileReader();
    reader.onload = (e) => handleCsvReady(e.target?.result as string);
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handlePaste = (text: string) => {
    if (text.includes(",") && text.includes("\n")) handleCsvReady(text);
  };

  // Import
  const handleImport = async () => {
    const nameCol = Object.entries(colMap).find(([, v]) => v === "name")?.[0];
    const emailCol = Object.entries(colMap).find(([, v]) => v === "email")?.[0];
    if (!nameCol || !emailCol) {
      setParseError("You must map a column to Name and Email before importing."); return;
    }
    setParseError("");
    setStep("importing");
    setProgress({ current: 0, total: allRows.length });
    let ok = 0, fail = 0;

    for (let i = 0; i < allRows.length; i++) {
      const row = allRows[i];
      setProgress({ current: i + 1, total: allRows.length });

      const body: Record<string, string> = { source_type: "csv_import" };
      Object.entries(colMap).forEach(([csvCol, field]) => {
        if (field && row[csvCol]?.trim()) body[field] = row[csvCol].trim();
      });
      if (!body.name || !body.email) { fail++; continue; }

      try {
        const res = await fetch(`${backendUrl}/api/dashboard/leads`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        res.ok ? ok++ : fail++;
      } catch { fail++; }
    }

    setResult({ ok, fail });
    setStep("done");
    if (ok > 0) onSuccess(ok);
  };

  if (!open) return null;

  const mappedCount = Object.values(colMap).filter(Boolean).length;
  const hasNameAndEmail =
    Object.values(colMap).includes("name") && Object.values(colMap).includes("email");

  return (
    <div className="lim-overlay" onClick={handleClose}>
      <div className="lim-panel" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="lim-header">
          <div className="lim-header-left">
            <h3 className="lim-title">Import Leads from CSV</h3>
            {step === "map" && (
              <span className="lim-badge">{allRows.length} row{allRows.length !== 1 ? "s" : ""} detected</span>
            )}
          </div>
          <button className="lim-close" onClick={handleClose}>✕</button>
        </div>

        {/* Step indicator */}
        <div className="lim-steps">
          {(["upload", "map", "done"] as const).map((s, i) => {
            const labels = ["Upload", "Map Columns", "Complete"];
            const isDone = step === "done" || (step === "map" && i === 0) || (step === "importing" && i <= 1);
            const isCurrent = (step === "upload" && i === 0) || (step === "map" && i === 1) || ((step === "importing" || step === "done") && i === 2);
            return (
              <div key={s} className="lim-step-wrap">
                <div className={`lim-step-dot${isDone ? " done" : ""}${isCurrent ? " current" : ""}`}>
                  {isDone && !isCurrent ? "✓" : i + 1}
                </div>
                <span className={`lim-step-label${isCurrent ? " cur" : ""}`}>{labels[i]}</span>
                {i < 2 && <div className={`lim-step-line${isDone ? " done" : ""}`} />}
              </div>
            );
          })}
        </div>

        {/* Body */}
        <div className="lim-body">

          {/* ── Step 1: Upload ── */}
          {step === "upload" && (
            <div className="lim-upload-area">
              <div
                className={`lim-dropzone${dragOver ? " drag" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.4 }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <div className="lim-drop-title">Drag & drop your CSV here</div>
                <div className="lim-drop-sub">or click to browse files</div>
                <span className="lim-drop-ext">.csv, .txt</span>
                <input ref={fileRef} type="file" accept=".csv,.txt" style={{ display: "none" }}
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </div>

              <div className="lim-or"><span>or paste CSV text directly</span></div>

              <textarea
                className="lim-paste-area"
                placeholder={`Name,Email,Phone,Company,Service\nJohn Smith,john@example.com,9876543210,Acme Corp,SEO`}
                rows={5}
                value={csvText}
                onChange={(e) => { setCsvText(e.target.value); handlePaste(e.target.value); }}
              />

              {parseError && <div className="lim-error">{parseError}</div>}

              <div className="lim-upload-hint">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                CSV must have a header row. Required columns: <strong>Name</strong> and <strong>Email</strong>.
              </div>
            </div>
          )}

          {/* ── Step 2: Map columns ── */}
          {step === "map" && (
            <div className="lim-map-area">
              <div className="lim-map-intro">
                Match your CSV columns to lead fields. Columns mapped to <strong>Name</strong> and <strong>Email</strong> are required.
              </div>

              <div className="lim-col-map">
                {headers.map((header) => (
                  <div key={header} className="lim-map-row">
                    <div className="lim-csv-col">
                      <span className="lim-csv-col-name">{header}</span>
                      {previewRows[0]?.[header] && (
                        <span className="lim-csv-col-sample">e.g. {previewRows[0][header]}</span>
                      )}
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--color-text-muted)", flexShrink: 0 }}>
                      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                    </svg>
                    <select
                      className="lim-field-sel"
                      value={colMap[header] ?? ""}
                      onChange={(e) => setColMap((prev) => ({ ...prev, [header]: e.target.value }))}
                    >
                      {LEAD_FIELDS.map((f) => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Preview table */}
              {previewRows.length > 0 && (
                <div className="lim-preview">
                  <div className="lim-preview-title">Preview (first {previewRows.length} rows)</div>
                  <div className="lim-preview-scroll">
                    <table className="lim-preview-table">
                      <thead>
                        <tr>
                          {headers.map((h) => (
                            <th key={h}>
                              {h}
                              {colMap[h] && (
                                <span className="lim-preview-mapped">→ {colMap[h].replace("_", " ")}</span>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {previewRows.map((row, i) => (
                          <tr key={i}>
                            {headers.map((h) => <td key={h}>{row[h] || <span style={{ opacity: 0.3 }}>—</span>}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {parseError && <div className="lim-error">{parseError}</div>}

              <div className="lim-map-footer">
                <span className="lim-map-count">
                  {mappedCount} column{mappedCount !== 1 ? "s" : ""} mapped
                  {!hasNameAndEmail && <span className="lim-map-warn"> — map Name + Email to continue</span>}
                </span>
                <div style={{ display: "flex", gap: "0.6rem" }}>
                  <button className="btn btn-outline" style={{ fontSize: "0.8rem", padding: "0.45rem 0.875rem" }}
                    onClick={() => { setStep("upload"); setParseError(""); }}>
                    ← Back
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: "0.8rem", padding: "0.45rem 1rem" }}
                    onClick={handleImport}
                    disabled={!hasNameAndEmail}
                  >
                    Import {allRows.length} Leads →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Importing ── */}
          {step === "importing" && (
            <div className="lim-progress-area">
              <div className="lim-progress-icon">
                <div className="lim-spinner" />
              </div>
              <div className="lim-progress-title">Importing leads…</div>
              <div className="lim-progress-bar-bg">
                <div
                  className="lim-progress-bar-fill"
                  style={{ width: `${progress.total ? (progress.current / progress.total) * 100 : 0}%` }}
                />
              </div>
              <div className="lim-progress-label">
                {progress.current} / {progress.total}
              </div>
            </div>
          )}

          {/* ── Step 4: Done ── */}
          {step === "done" && (
            <div className="lim-done-area">
              <div className="lim-done-icon">
                {result.ok > 0
                  ? <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="9 12 11 14 15 10" /></svg>
                  : <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FF3CAC" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>}
              </div>
              <div className="lim-done-title">
                {result.ok > 0 ? "Import complete!" : "Import failed"}
              </div>
              <div className="lim-done-stats">
                {result.ok > 0 && (
                  <div className="lim-done-stat ok">
                    <strong>{result.ok}</strong>
                    <span>imported</span>
                  </div>
                )}
                {result.fail > 0 && (
                  <div className="lim-done-stat fail">
                    <strong>{result.fail}</strong>
                    <span>skipped</span>
                  </div>
                )}
              </div>
              {result.fail > 0 && (
                <p className="lim-done-note">
                  Rows were skipped if Name or Email was missing, or if they already exist.
                </p>
              )}
              <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.5rem" }}>
                <button className="btn btn-outline" style={{ fontSize: "0.8rem" }} onClick={reset}>
                  Import more
                </button>
                <button className="btn btn-primary" style={{ fontSize: "0.8rem" }} onClick={handleClose}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .lim-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:1100;display:flex;align-items:center;justify-content:center;padding:1rem;animation:limFadeIn .15s ease}
        @keyframes limFadeIn{from{opacity:0}to{opacity:1}}
        .lim-panel{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-xl);width:100%;max-width:640px;max-height:90vh;display:flex;flex-direction:column;animation:limSlide .2s cubic-bezier(0.16,1,0.3,1)}
        @keyframes limSlide{from{opacity:0;transform:translateY(-12px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .lim-header{display:flex;justify-content:space-between;align-items:center;padding:1.25rem 1.5rem;border-bottom:1px solid var(--color-border)}
        .lim-header-left{display:flex;align-items:center;gap:0.75rem}
        .lim-title{font-size:1rem;font-weight:700;margin:0}
        .lim-badge{font-size:0.65rem;font-weight:700;padding:0.15rem 0.5rem;border-radius:100px;background:rgba(10,255,157,0.1);color:#0AFF9D}
        .lim-close{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:1.1rem;line-height:1;padding:0.25rem;border-radius:var(--radius-sm);transition:color 0.15s}
        .lim-close:hover{color:var(--color-text-primary)}

        /* Steps */
        .lim-steps{display:flex;align-items:center;padding:1rem 1.5rem;border-bottom:1px solid var(--color-border);gap:0}
        .lim-step-wrap{display:flex;align-items:center;gap:0.5rem}
        .lim-step-dot{width:22px;height:22px;border-radius:50%;border:2px solid var(--color-border);background:transparent;display:flex;align-items:center;justify-content:center;font-size:0.62rem;font-weight:800;color:var(--color-text-muted);flex-shrink:0;transition:all 0.2s}
        .lim-step-dot.done{background:rgba(10,255,157,0.15);border-color:#0AFF9D;color:#0AFF9D}
        .lim-step-dot.current{background:var(--color-mint);border-color:var(--color-mint);color:#000}
        .lim-step-label{font-size:0.72rem;font-weight:600;color:var(--color-text-muted);white-space:nowrap}
        .lim-step-label.cur{color:var(--color-text-primary)}
        .lim-step-line{flex:1;height:1px;background:var(--color-border);margin:0 0.75rem;min-width:30px;transition:background 0.3s}
        .lim-step-line.done{background:#0AFF9D;opacity:0.4}

        /* Body */
        .lim-body{flex:1;overflow-y:auto;padding:1.5rem}
        .lim-body::-webkit-scrollbar{width:4px}
        .lim-body::-webkit-scrollbar-thumb{background:var(--color-border);border-radius:2px}

        /* Upload step */
        .lim-upload-area{display:flex;flex-direction:column;gap:1rem}
        .lim-dropzone{border:2px dashed var(--color-border);border-radius:var(--radius-lg);padding:2rem;display:flex;flex-direction:column;align-items:center;gap:0.5rem;cursor:pointer;transition:all 0.2s;text-align:center}
        .lim-dropzone:hover,.lim-dropzone.drag{border-color:var(--color-mint);background:rgba(10,255,157,0.04)}
        .lim-drop-title{font-size:0.9rem;font-weight:600;color:var(--color-text-primary);margin-top:0.25rem}
        .lim-drop-sub{font-size:0.78rem;color:var(--color-text-muted)}
        .lim-drop-ext{font-size:0.65rem;font-weight:700;padding:0.15rem 0.5rem;border-radius:100px;background:var(--color-bg);border:1px solid var(--color-border);color:var(--color-text-muted);margin-top:0.25rem}
        .lim-or{display:flex;align-items:center;gap:0.75rem;color:var(--color-text-muted);font-size:0.72rem}
        .lim-or::before,.lim-or::after{content:"";flex:1;height:1px;background:var(--color-border)}
        .lim-paste-area{width:100%;padding:0.75rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.78rem;font-family:var(--font-mono);resize:vertical;outline:none;line-height:1.5;box-sizing:border-box;transition:border-color 0.2s}
        .lim-paste-area:focus{border-color:var(--color-mint)}
        .lim-upload-hint{display:flex;align-items:flex-start;gap:0.5rem;font-size:0.72rem;color:var(--color-text-muted);background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.65rem 0.75rem}
        .lim-error{font-size:0.78rem;color:#FF3CAC;background:rgba(255,60,172,0.08);border:1px solid rgba(255,60,172,0.25);border-radius:var(--radius-md);padding:0.6rem 0.75rem}

        /* Map step */
        .lim-map-area{display:flex;flex-direction:column;gap:1.25rem}
        .lim-map-intro{font-size:0.8rem;color:var(--color-text-muted);line-height:1.5}
        .lim-col-map{display:flex;flex-direction:column;gap:0.5rem}
        .lim-map-row{display:grid;grid-template-columns:1fr 16px 1fr;align-items:center;gap:0.75rem}
        .lim-csv-col{display:flex;flex-direction:column;gap:0.15rem;min-width:0}
        .lim-csv-col-name{font-size:0.8rem;font-weight:600;color:var(--color-text-primary);font-family:var(--font-mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .lim-csv-col-sample{font-size:0.65rem;color:var(--color-text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .lim-field-sel{padding:0.45rem 0.65rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.78rem;outline:none;transition:border-color 0.2s;width:100%}
        .lim-field-sel:focus{border-color:var(--color-mint)}

        /* Preview table */
        .lim-preview{display:flex;flex-direction:column;gap:0.5rem}
        .lim-preview-title{font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted)}
        .lim-preview-scroll{overflow-x:auto;border:1px solid var(--color-border);border-radius:var(--radius-md)}
        .lim-preview-table{width:100%;border-collapse:collapse;font-size:0.72rem}
        .lim-preview-table th{padding:0.5rem 0.6rem;text-align:left;font-weight:700;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap;background:var(--color-bg)}
        .lim-preview-table td{padding:0.45rem 0.6rem;color:var(--color-text-secondary);border-bottom:1px solid var(--color-border);max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .lim-preview-table tr:last-child td{border-bottom:none}
        .lim-preview-mapped{display:block;font-size:0.6rem;color:var(--color-mint);margin-top:1px;font-weight:600}

        .lim-map-footer{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding-top:0.25rem;border-top:1px solid var(--color-border)}
        .lim-map-count{font-size:0.75rem;color:var(--color-text-muted)}
        .lim-map-warn{color:#FF3CAC}

        /* Importing step */
        .lim-progress-area{display:flex;flex-direction:column;align-items:center;gap:1.25rem;padding:2rem 0}
        .lim-progress-icon{width:56px;height:56px;border-radius:50%;background:rgba(10,255,157,0.1);display:flex;align-items:center;justify-content:center}
        .lim-spinner{width:28px;height:28px;border:3px solid rgba(10,255,157,0.2);border-top-color:#0AFF9D;border-radius:50%;animation:limSpin 0.7s linear infinite}
        @keyframes limSpin{to{transform:rotate(360deg)}}
        .lim-progress-title{font-size:1rem;font-weight:700;color:var(--color-text-primary)}
        .lim-progress-bar-bg{width:100%;max-width:300px;height:6px;background:var(--color-bg);border-radius:100px;overflow:hidden}
        .lim-progress-bar-fill{height:100%;background:var(--color-mint);border-radius:100px;transition:width 0.3s ease}
        .lim-progress-label{font-size:0.78rem;color:var(--color-text-muted)}

        /* Done step */
        .lim-done-area{display:flex;flex-direction:column;align-items:center;gap:1rem;padding:1.5rem 0;text-align:center}
        .lim-done-icon{width:64px;height:64px;border-radius:50%;background:rgba(10,255,157,0.08);display:flex;align-items:center;justify-content:center}
        .lim-done-title{font-size:1.15rem;font-weight:800;color:var(--color-text-primary)}
        .lim-done-stats{display:flex;gap:1.5rem}
        .lim-done-stat{display:flex;flex-direction:column;align-items:center;gap:0.2rem}
        .lim-done-stat strong{font-size:2rem;font-weight:800;line-height:1}
        .lim-done-stat span{font-size:0.72rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.08em}
        .lim-done-stat.ok strong{color:#0AFF9D}
        .lim-done-stat.fail strong{color:#FF3CAC}
        .lim-done-note{font-size:0.75rem;color:var(--color-text-muted);max-width:320px;line-height:1.5;margin:0}

        @media(max-width:600px){.lim-panel{max-height:96vh}.lim-map-row{grid-template-columns:1fr}.lim-step-label{display:none}}
      `}</style>
    </div>
  );
}
