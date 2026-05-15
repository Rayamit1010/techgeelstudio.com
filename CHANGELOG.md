# Changelog

All notable changes to TechGeekStudio will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [3.10.0] — 2026-05-15

### Tasks & Project Board

#### Frontend
- **`app/dashboard/tasks/page.tsx`** — new Kanban + list task management page (~570 lines):
  - **Board view** (default): 4 Kanban columns — To Do (gray), In Progress (violet), Review (gold), Done (mint) — each column has a coloured top border, task count badge, scrollable card area, and a per-column "+ Add task" shortcut that pre-fills the status in the create modal
  - **List view**: sortable table with columns Priority pill, Title, Client, Status pill, Due Date, Assignee; hidden columns collapse gracefully at ≤768px
  - **View toggle** button group (Board / List) in the header toolbar
  - **Stats strip**: 6 cards — Total Tasks, To Do, In Progress, Due Today (gold), Overdue (pink), Done This Week (mint)
  - **Toolbar**: live search (title + client name) and priority filter chips (All / Urgent / High / Normal / Low)
  - **`TaskCard` sub-component**: priority dot (colour-coded), title, client name (if linked), due date with overdue (⚠ red) / today (gold) indicators, ← → arrow buttons to move to adjacent columns without opening the panel
  - **`TaskPanel` detail panel** (sticky sidebar / full-screen on mobile):
    - Header: priority dot + title + edit toggle + close button
    - Status + priority + overdue badges
    - Meta grid: Due date, Client, Assignee, Created
    - Description notes box (when present)
    - **Inline edit mode**: title, description, priority, due date, assignee — Save / Cancel without page reload
    - **"Move to" buttons**: single-click to jump to any status (current status excluded)
    - Inline delete confirmation (no browser `confirm()`)
  - **Create modal** (640px): title (required), description, status dropdown (pre-filled from column shortcut), priority dropdown, due date, lead picker (populates client_name from selected lead), assignee text input
  - **Optimistic UI**: status changes, updates, and deletes apply immediately to local state; API calls fire in background — unblocked even if backend endpoint doesn't exist yet
  - **4 task statuses**: `todo` | `in_progress` | `review` | `done` with `next`/`prev` pointers for arrow navigation
  - **4 priority levels**: urgent (pink) | high (violet) | normal (gold) | low (gray)
  - Responsive: board 4→2→1 columns; list columns collapse at ≤768px; panel goes full-screen on mobile
- **`app/dashboard/layout.tsx`**:
  - Added **Tasks & Projects** entry to the Automation nav group (above AI Agents) with a checklist icon
  - Added `"/dashboard/tasks": "Tasks & Projects"` to `PAGE_TITLES`

---

## [3.9.0] — 2026-05-15

### Proposals & Quotes Builder

#### Frontend
- **`app/dashboard/proposals/page.tsx`** — new full-featured proposal management page (550+ lines):
  - **Stats strip**: 5 cards — Total Proposals, Pending (Sent + Viewed), Accepted, Acceptance Rate %, Pipeline Value (sum of all pending proposal totals)
  - **Filter tabs**: All / Draft / Sent / Viewed / Accepted / Declined with per-status counts
  - **Proposals list**: two-panel layout (list left, detail panel right); click any row to open the detail panel with a mint left-border active state
    - Columns: Client (name + email), Services (up to 2 chips + overflow count), Value (₹, mint), Status (colour-coded pill), Date (relative)
    - Responsive: services column hidden at ≤900px, date column hidden at ≤640px
  - **ProposalPanel** (sticky detail panel / full-screen on mobile):
    - Header: client name, email, status badge, close button
    - Meta row: Created, Valid Until, Total Value
    - Services table: name + description, price, period (one-time / monthly), total row
    - Notes block (if present)
    - **Status change actions**: single-click buttons to Mark Sent / Viewed / Accepted / Declined / Revert to Draft — optimistic update + backend `PUT /api/dashboard/proposals/{id}`
    - **Convert to Invoice** CTA (visible only when status = accepted) — links to `/dashboard/invoices`
    - **Print / PDF** button (`window.print()`) with `@media print` CSS that hides all chrome and shows only the proposal detail
    - Inline delete confirmation (no `confirm()` dialog) — shows "Delete? / Yes / Cancel" inline row
  - **Create Proposal modal** (760px max-width, scrollable):
    - **Lead picker**: `<select>` populated from `GET /api/dashboard/leads` — selecting a lead auto-fills client name + email
    - **Client fields**: Name (required) + Email (optional) — can be filled manually without picking a lead
    - **Service picker grid**: 12 TechGeekStudio service cards in a 3-column grid — click to toggle; each shows service name + default price + period; checkmark badge appears when selected
    - **Price override section**: appears after selecting services; individual `<input type="number">` for each selected service with live total calculation
    - **Valid Until** date picker + **Notes** textarea
    - Footer actions: Cancel | Save as Draft | **Create & Mark Sent**
  - **Optimistic create**: if backend returns 500 or is unreachable, proposal is saved to local state with `id: Date.now()` so the workflow continues unblocked
  - **12 service templates** with real TechGeekStudio pricing: SEO (₹15k/mo), PPC (₹20k/mo), Social (₹12k/mo), Web Design (₹45k), Content (₹10k/mo), Graphic Design (₹8k/mo), Shopify (₹35k), App Dev (₹1.2L), CRM Setup (₹25k), CMS Dev (₹40k), UI/UX (₹30k), AI Agent Dev (₹75k)
  - **5 proposal statuses** with distinct colour scheme: Draft (gray), Sent (violet), Viewed (gold), Accepted (mint), Declined (pink)
  - Responsive: 3-col service grid → 2-col → 1-col; stats 5-col → 2-col; side panel slides in as fixed overlay on mobile
- **`app/dashboard/layout.tsx`**:
  - Added **Proposals** entry to Marketing nav group (between Invoices and SEO Autopilot) with a checklist/tick icon
  - Added `"/dashboard/proposals": "Proposals & Quotes"` to `PAGE_TITLES`

---

## [3.8.0] — 2026-05-15

### Content Calendar

#### Frontend
- **`app/dashboard/calendar/page.tsx`** — new full-featured content calendar (378 lines):
  - **Month / Week view toggle**: month renders a 6-row × 7-col grid with day numbers; week renders 7 day columns across the selected ISO week
  - **4 event types** with distinct accent colours: `blog` (#0AFF9D mint), `email` (#7B2FFF violet), `social` (#FF3CAC pink), `lead` (#FFB800 gold)
  - **Parallel data fetch**: `Promise.all` against 4 backend endpoints simultaneously — blogs, emails, leads, social — with graceful individual error recovery; events normalised to a common `CalEvent` interface (`id`, `title`, `type`, `status`, `date`, `href?`, `meta?`)
  - **`eventMap`** computed via `useMemo`, keyed by `YYYY-MM-DD` string for O(1) day lookups; filter chips update the visible subset without re-fetching
  - **Stats strip**: 4 summary cards (total events, blogs, emails, social) derived from current-month events via `useMemo`; updates on navigation
  - **Filter chips**: per-type toggle pills in the toolbar; active/inactive state with matching accent colour; "all" toggling handled correctly
  - **Event detail panel (`EventPanel`)**: slide-in modal overlay on event click — shows icon, type badge, title, status badge, date, meta field, and a "Visit →" link when `href` is present; dismiss via Escape or backdrop click
  - **Navigation**: Prev / Next chevron buttons + **Today** shortcut button; month label updates immediately
  - **"New Post" quick-action** link to `/dashboard/blogs/new` in toolbar
  - **Legend bar** at bottom of calendar showing all 4 type colours
  - Responsive down to 540 px — event dots collapse to compact dot-only view, day cells shrink gracefully
- **`app/dashboard/layout.tsx`** — wired calendar into dashboard:
  - Added **Content Calendar** entry to the Content nav group (after AI Studio) with a calendar icon
  - Added `"/dashboard/calendar": "Content Calendar"` to `PAGE_TITLES`

---

## [3.7.0] — 2026-05-14

### Lead CSV Import + Confirm Dialogs

#### Frontend
- **`components/dashboard/LeadImportModal.tsx`** — new 3-step CSV import modal component:
  - **Step 1 – Upload**: drag-and-drop file zone (`.csv`/`.txt`) OR paste raw CSV text directly; file is read client-side via `FileReader`
  - **Step 2 – Map Columns**: auto-maps common column names (name, email, phone, company, service, budget, message/notes) with manual override selects; preview table shows first 5 rows with mapped field labels; blocks import unless Name + Email are mapped
  - **Step 3 – Importing**: live progress bar (`current / total`) as leads are created sequentially via `POST /api/dashboard/leads`; `source_type: "csv_import"` set automatically; rows missing name or email are skipped (counted as failed)
  - **Step 4 – Done**: success/failure count display with "Import more" / "Done" actions; triggers `onSuccess(count)` callback to refresh the leads table and show a toast
  - Full CSV parser handles quoted fields, CRLF line endings, and mixed delimiters
- **`app/dashboard/leads/page.tsx`** — integrated the import feature:
  - Imports `LeadImportModal` and renders it at the page root with `importOpen` state
  - Added **Import CSV** button to the header (left of Export CSV)
  - Added `toast` state + `showToast()` function — leads page now uses in-page toasts instead of browser alerts
  - Replaced `confirm()` in `handleDelete` with a proper **inline confirmation dialog**: shows lead name + email, Cancel / Delete buttons, styled with the danger (pink) accent
  - Added `confirmDeleteLead()` async function that actually performs the DELETE and shows a toast on completion

---

## [3.6.0] — 2026-05-14

### Toast Notifications + Audit Log Viewer

#### Frontend
- **Toast-ified all remaining `alert()` dialogs** — replaced every browser `alert()` call across 4 pages with the consistent in-page toast pattern (`useState<{msg,ok}|null>` + `showToast(msg, ok=true)` + 3500ms auto-dismiss):
  - **`/dashboard/ai-studio`**: "Save to Blog" success and error states
  - **`/dashboard/blogs`**: toggle-status failure
  - **`/dashboard/invoices`**: create-invoice failure, network error, invoice-created success, send-invoice action result, action-failed fallback — 5 call-sites replaced
  - **`/dashboard/portfolio`**: save-success (create vs. update) and save-failure — already had toast structure; wired remaining branches
- **`app/dashboard/audit-logs/page.tsx`** — new full-featured audit log viewer:
  - Fetches paginated audit entries from `GET /api/dashboard/audit-logs` with `module`, `action`, `per_page`, and `page` query params
  - **Stats strip**: 5 cards — entries on this page, total records, today's entry count, unique users active, modules touched — all derived from current response
  - **Filters bar**: Module dropdown (14 options incl. All), Action dropdown (14 options incl. All), Per-page selector (25 / 50 / 100 / 200)
  - **Table columns**: When (relative + tooltip datetime), Who (avatar + name / email), Action (color-coded pill — `create`→mint, `update`→violet, `delete`→pink, `login`→blue, etc.), Module (gray pill), Subject (`shortModel()` strips App\Models\ namespace + `#id`), Route (monospace), IP address, expand toggle
  - **Expandable diff rows**: clicking the chevron toggle opens a `colspan=8` row containing `<DiffViewer>` — a side-by-side old / new JSON comparison that highlights changed keys in amber; keys present in only one side shown in the appropriate column
  - **Pagination**: Previous / Next buttons with "Page N of M" and total-count display; resets to page 1 when filters change
  - **Responsive**: Route + IP columns hidden at < 900 px; Subject + email hidden at < 600 px
- **`app/dashboard/layout.tsx`** — wired Audit Log into the sidebar:
  - Added **Audit Log** entry to the System nav group (between API Keys and Settings) with a document-list icon
  - Added `"/dashboard/audit-logs": "Audit Log"` and `"/dashboard/api-keys": "API Keys"` to `PAGE_TITLES`

---

## [3.5.0] — 2026-05-14

### Global Cmd+K Command Palette

#### Frontend
- **`components/dashboard/CommandPalette.tsx`** — new standalone component (373 lines):
  - Opens on `Cmd+K` / `Ctrl+K` from anywhere in the dashboard, or via the **Search** button added to the topbar
  - **Navigation section** (no query): shows top 7 quick-jump destinations — Dashboard, Leads, Analytics, AI Studio, Agents, Invoices, Email Campaigns, Chatbot, Social, SEO, WhatsApp, Portfolio, Blog Manager, Page Content, API Keys, Settings
  - **Quick Actions section** (when typing): all 16 navigation destinations filtered by label, description, and keyword tags — so typing "email" surfaces both "Email Campaigns" and "chatbot", typing "seo" surfaces SEO Autopilot, etc.
  - **Live search — Leads** (query ≥ 2 chars): debounced 280ms `GET /api/dashboard/leads?search={q}&limit=5` — results show name + email + status, click navigates to `/dashboard/leads/{id}` (lead detail page)
  - **Live search — Blogs** (query ≥ 2 chars): `GET /api/dashboard/blogs?search={q}&limit=5` — results show title + status (Published / Draft), click navigates to edit page
  - **Keyboard navigation**: `↑↓` arrows move selection, `Enter` navigates, `Esc` closes; selected item always scrolls into view
  - `onMouseEnter` also moves selection (mouse + keyboard work simultaneously)
  - Loading spinner appears while search is in-flight
  - Empty state shown when query ≥ 2 chars returns no results
  - Spring-curve entry animation (`cubic-bezier(0.16, 1, 0.3, 1)`)
  - Full light theme support (`[data-dash-theme="light"]` overrides)
  - Mobile-responsive: sub-labels hidden on narrow screens, panel shrinks to screen width
- **`app/dashboard/layout.tsx`** — integrated the palette:
  - Added `cmdOpen` state + global `keydown` listener for `⌘K` / `Ctrl+K`
  - Added **Search button** to topbar (left of the bell icon): shows search icon + "Search" label + `⌘K` keyboard shortcut hint; collapses to icon-only on mobile
  - Renders `<CommandPalette>` at root of the layout so it overlays the entire dashboard

---

## [3.4.0] — 2026-05-14

### Agent Config Editor

#### Frontend
- **`/dashboard/agents`** — added inline config editor in the right panel (`app/dashboard/agents/page.tsx`):
  - `AGENT_CONFIG_SCHEMA` constant maps each agent key to a typed field definition list (`FieldDef[]`) — label, input type (number / email / tel), min/max constraints, placeholder, and optional hint text
  - When an agent card is clicked and the agent has configurable fields, a **Configure** section renders above the live logs in the right panel, pre-filled from the agent's current `config` object
  - **Field definitions per agent**:
    - `lead_nurture`: `delay_hours_min`, `delay_hours_max`, `max_per_run`
    - `stale_lead_reactivation`: `stale_days_min`, `stale_days_max`, `max_per_run`
    - `weekly_analytics`: `report_email`
    - `seo_content_gap`: `report_email`
    - `lead_scoring_refresh`: `alert_phone` (with country-code hint)
    - `social_auto_publish`: `max_per_run`
    - `content_scheduler`: `max_per_run`
    - `invoice_collection`: no user-configurable fields (thresholds are hardcoded)
  - **Save Config** button calls `PUT /api/dashboard/agents/{key}/config` with the edited values; updates local state on success to keep draft in sync with server
  - Draft is re-initialized from `agent.config` whenever the selected agent changes
  - A subtle "Click to configure ⚙" hint appears on hover/selection on any agent card that has configurable fields

---

## [3.3.0] — 2026-05-14

### Analytics Dashboard Redesign

#### Frontend
- **`/dashboard/analytics`** — full rebuild of the analytics page (`app/dashboard/analytics/page.tsx`):
  - Replaced all raw inline styles (`style={{ background: "rgba(...)" }}`, `fontSize: 28`) with CSS class + design system variable-based approach, consistent with every other dashboard page
  - **KPI grid**: 6 stat cards (Total Leads, This Month, Conversion Rate, Chat Sessions, Published Posts, Portfolio Items) with icons and a month-over-month delta badge on Total Leads
  - **Lead Trend chart**: 30-day SVG bar chart with hover tooltips showing date and lead count per day
  - **Conversion Funnel**: SVG funnel showing New → Contacted → Qualified → Converted pipeline with percentage labels
  - **Leads by Source**: horizontal bar chart for all source types (Contact Form, Chatbot, Audit Form, etc.)
  - **Chatbot Performance**: score meter gauge (SVG), sessions/leads captured, capture rate
  - **Content Overview**: 2×2 grid with Total Posts, Published, Drafts, Portfolio count
  - **Leads by Service Interest** and **Leads by Budget Range**: dual horizontal bar charts
  - **Google Search Console section**: full 4-state handling — `not_configured` (prompt to add key + link to API Keys settings), `error` (shows message), `cache` (fallback data warning), `gsc` (live clicks/impressions bars + CTR/position callouts)
  - **Top Pages table**: URL, clicks, impressions, CTR, position
  - **Recent Published Posts**: list of latest blog posts with reading time and AI tone score
  - Two-phase loading: core data (overview, leads, chatbot, content, pipeline) fetched in parallel with `Promise.allSettled`; GSC data loaded separately to avoid blocking the main render

---

## [3.2.0] — 2026-05-14

### Chatbot Inbox, Email Campaigns, Analytics Navigation

#### Frontend
- **Analytics** added to the Overview group in the dashboard sidebar (`/dashboard/analytics`)
- **Email Campaigns** added to the Marketing group in the dashboard sidebar (`/dashboard/email`)
- **Chatbot Inbox** added to the Marketing group in the dashboard sidebar (`/dashboard/chatbot`)
- **`/dashboard/chatbot`** — new Chatbot Inbox page (`app/dashboard/chatbot/page.tsx`):
  - Stats row: total sessions, leads captured, capture rate (current page), avg messages/session
  - Conversation list with session ID, visitor lead status badge, message count, and relative timestamp
  - `TranscriptPanel` sticky side panel showing full chat bubble transcript with role-coloured messages (visitor vs. AI)
  - Conversations that arrive paginated (without full `messages`) are lazily fetched when opened
  - Pagination with prev/next controls and page counter
- **`/dashboard/email`** — new Email Campaigns page (`app/dashboard/email/page.tsx`):
  - Campaign list with status pill, recipient count, subject, and relative timestamps
  - Status pill colours: draft=gray, scheduled=violet, queued=amber, sending/sent=mint, cancelled=pink
  - `CampaignModal` compose/preview tabs: textarea for editing HTML body + live preview via `dangerouslySetInnerHTML`
  - `CampaignPanel` detail view with recipient count, send/dispatch button (enabled for draft and scheduled campaigns), and status badge
  - Create campaign form with subject, body, and optional scheduled send time
  - `handleDispatch` reads confirmed recipient count from backend 202 response

---

## [3.1.0] — 2026-05-14

### Lead Detail / CRM View

#### Backend
- **`GET /api/dashboard/leads/{lead}`** — new endpoint returning full lead data including `score`, `priority`, and a parsed `timeline[]` array derived from agent-activity tags embedded in the notes field
- **`LeadController::show()`** — returns complete lead detail; `parseTimeline()` private helper regex-extracts `[auto-nurtured:*]`, `[auto-reactivated:*]`, `[reminder_sent:*]`, `[firm_sent:*]`, `[escalated:*]` tags and returns a sorted chronological event list
- **`LeadController::update()`** — expanded to accept `priority`, `follow_up_at`, `assigned_to` fields in addition to `status` and `notes`
- **`Lead` model** — added `score`, `priority`, `assigned_to`, `follow_up_at` to `$fillable` so `update()` can mass-assign them

#### Frontend
- **`/dashboard/leads/[id]`** — new full CRM detail page (`app/dashboard/leads/[id]/page.tsx`):
  - Hero section: avatar initials circle, lead name, priority badge, status pill, source, timeAgo, quick-action buttons (Email / Call / WhatsApp)
  - **Contact Information** card: all fields in a clean info-grid with email as a clickable mailto link
  - **Pipeline Status**: horizontal step buttons (new → contacted → qualified → converted) with connectors that fill as the lead progresses, plus a "Mark Lost" side button
  - **Lead Score Ring**: SVG circular gauge coloured by priority tier (urgent/high/normal/low) with a score breakdown showing which signals contributed
  - **Priority Override**: 2×2 grid of priority buttons + save; overrides AI scoring
  - **Follow-up Date**: date picker input with backend save
  - **Internal Notes**: textarea that strips and re-presents only the human-written notes (agent activity tags are shown separately in the timeline)
  - **Agent Activity Timeline**: chronological list of every automated agent touchpoint parsed from the notes field (nurture emails, re-engagement, invoice reminders, escalations) with coloured dots and event type icons; falls back to an empty-state message
  - **Danger Zone**: delete button with confirm dialog, redirects to `/dashboard/leads` after deletion
- **`/dashboard/leads`** list page updates:
  - Added **Score** column showing numeric score coloured by priority tier
  - Added **👁 view button** on each row linking to `/dashboard/leads/[id]`
  - Added **"Full CRM →" link** in the existing side panel header for quick navigation
  - `Lead` interface updated to include `score` and `priority` fields

---

## [3.0.0] — 2026-05-14 🤖

### Autonomous AI Agent System — v3.0.0

This release introduces a full autonomous agent runtime that operates 24/7 via the existing cron infrastructure, requiring zero queue workers or additional dependencies.

#### 🤖 Agent Infrastructure
- **`BaseAgent`** abstract class — full execution lifecycle: `isDue()` check → mark running → `run()` → persist result → log
  - `AgentResult` immutable value object: `::success()`, `::failure()`, `::skipped()`
  - `cfg(key, default)` for per-agent config stored in `agent_runs.config` JSON column
  - `info/warning/error/success` structured log helpers writing to `agent_logs` table
  - `BaseAgent::all()` agent registry returns all 8 agents in execution-priority order
  - `BaseAgent::only(keys[])` for filtered execution
- **`agent_runs` table** — state, schedule, counters, last status per agent, seeded with all 8 agents on migrate
- **`agent_logs` table** — structured log stream: agent_key, run_id (UUID), level, message, JSON context

#### 8 Autonomous Agents
1. **`ContentSchedulerAgent`** (every 5 min) — publishes blog posts when `scheduled_at` passes; flags newly published posts for social copy generation
2. **`LeadNurtureAgent`** (every 30 min) — detects new leads in the 2–12h window without follow-up; generates a fully personalised AI email (name, service, budget) and sends it; marks `[auto-nurtured:timestamp]` to prevent re-targeting
3. **`LeadScoringRefreshAgent`** (hourly) — rescores all active pipeline leads; fires a WhatsApp alert to the sales phone when any lead first enters the "urgent" tier (score ≥ 75)
4. **`StaleLeadReactivationAgent`** (daily) — re-engages "contacted" leads silent for 7–30 days with an AI-written warm re-engagement email offering a free audit
5. **`InvoiceCollectionAgent`** (daily) — tiered invoice reminders: Day 1–3 → gentle email; Day 4–7 → email + WhatsApp; Day 8+ → urgent escalation (weekly max); tracks state in invoice notes to avoid duplicate sends
6. **`SocialAutoPublishAgent`** (daily) — generates LinkedIn/Twitter/Instagram copy for newly published blogs using AI; stores drafts in `schema_markup._social_drafts` for review before publish
7. **`WeeklyAnalyticsAgent`** (weekly) — computes full KPI snapshot (leads, revenue, content, overdue invoices) and emails an AI-written executive summary with data-rich HTML report
8. **`SeoContentGapAgent`** (weekly) — audits all published blogs and pages for 8 gap categories (missing meta, thin content, no keyword, low tone score, etc.); emails a prioritised fix list with AI summary

#### 🛠 Agent Management API
- `GET /api/dashboard/agents` — list all agents with status, counters, next-run countdown
- `GET /api/dashboard/agents/{key}` — single agent detail
- `PATCH /api/dashboard/agents/{key}/toggle` — enable/disable
- `PUT /api/dashboard/agents/{key}/config` — update config (e.g., delay_hours_min, report_email)
- `POST /api/dashboard/agents/{key}/run` — manual trigger (bypasses cooldown)
- `GET /api/dashboard/agents/{key}/logs` — agent-specific log stream
- `DELETE /api/dashboard/agents/{key}/logs` — clear agent logs
- `GET /api/dashboard/agents/logs/all` — global log stream across all agents, filterable by level

#### 🖥 Artisan Command
- `php artisan agents:run` — run all enabled + due agents
- `php artisan agents:run --key=lead_nurture,invoice_collection` — targeted execution
- `php artisan agents:run --force` — bypass cooldown (useful for manual testing)
- `php artisan agents:run --list` — tabular status overview

#### ⏱ Scheduling
- `agents:run` added to `routes/console.php` on `->everyFiveMinutes()->withoutOverlapping(4)`
- Single cron line replaces per-agent scheduling; each agent self-regulates via `isDue()`

#### 🖥 Frontend: `/dashboard/agents`
- Live agent status cards grouped by category (leads, content, finance, analytics, seo, social)
- Per-agent stats: status, next run, total runs, success rate
- Enable/disable toggle per agent
- One-click manual run button with loading state
- Sticky live log panel with level filter (all/error/warning/success/info)
- Click-to-filter logs by agent; per-agent log clear
- Auto-polls every 20 seconds to reflect running status
- "AI Agents" nav item added to dashboard sidebar under "Automation" group

---

## [2.4.0] — 2026-05-14 🔐

### Security & Platform Reliability Release

#### 🔐 Security
- **TOTP Two-Factor Authentication** — Pure-PHP RFC 6238 implementation, zero extra dependencies
  - `GET /api/auth/2fa/setup` — generates secret + QR provisioning URI
  - `POST /api/auth/2fa/enable` — verify first code, save secret, return 8 recovery codes
  - `POST /api/auth/2fa/disable` — password-confirmed disablement
  - Login returns `{ requires_2fa, two_factor_token }` challenge when 2FA is on
  - `POST /api/auth/2fa/challenge` — exchanges temp token + TOTP/recovery code for Sanctum token
  - Recovery codes: one-time use, auto-removed on consumption
- **Audit Logging System** — full dashboard activity trail
  - New `audit_logs` table (user, action, module, model, old/new values, IP, user-agent)
  - `AuditDashboardActions` middleware auto-captures all POST/PUT/PATCH/DELETE on `auth:sanctum` routes
  - `GET /api/dashboard/audit-logs` — filterable by module, action, user_id
  - `AuditLog::record()` static convenience method used throughout auth events

#### 🐛 Fixed
- **Lead scoring not triggered on contact form** — `LeadScoringService::scoreAndSave()` now called automatically in `LeadController::store()` immediately after `Lead::create()`; previously only fired on WhatsApp webhook
- **Email campaigns timing out on large lists** — `dispatch()` no longer sends emails synchronously in HTTP request loop; now marks campaign `queued` (HTTP 202) and delegates to cron
- **Fake `rand()` GSC analytics** — `AnalyticsController::gscData()` and `topPages()` replaced with real Google Search Console API calls; OAuth2 refresh token flow with 6-hour cache; graceful `not_configured` response when credentials absent
- **SERP provider never activatable from dashboard** — `SERP_API_KEY`, `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` added to `ALLOWED_KEYS` and `CONFIG_MAP`; settings now take effect at runtime without redeploy

#### ✨ Added
- **`ProcessEmailCampaigns` Artisan command** — `email:process-campaigns`, runs every minute via cron with `withoutOverlapping(5)`; processes 20 emails/tick, uses `sent_count` as resume cursor; finalises campaign when batch exhausted
- **S3 / Cloudflare R2 storage readiness** — new `r2` disk in `filesystems.php`; `FILESYSTEM_DISK`, `AWS_ENDPOINT`, `AWS_USE_PATH_STYLE_ENDPOINT` added to settings allowlist; switching from local to S3/R2 is now a dashboard settings change with zero redeploy
- **`TwoFactorService`** — standalone RFC 6238 TOTP implementation (base32 encode/decode, HOTP, window validation, recovery code generation/verification)
- **`GOOGLE_SEARCH_CONSOLE_SITE`** mapped in `config/services.php`; `GSC_REFRESH_TOKEN` + `PAGESPEED_API_KEY` + `FILESYSTEM_DISK` added to `CONFIG_MAP` for live runtime updates
- **`User` model** — `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_enabled` fields; both 2FA fields hidden from serialization

#### 🔧 Changed
- `AuthController` — `login()` now returns 2FA challenge instead of token when `two_factor_enabled = true`; `me()` now exposes `two_factor_enabled` flag
- `SettingsController` — 11 new keys in `ALLOWED_KEYS`; 7 new entries in `CONFIG_MAP`
- `EmailCampaign` status lifecycle: `draft → queued → sent` (previously `draft → sending → sent`)
- `api.php` — protected routes group now includes `AuditDashboardActions` middleware; 2FA routes registered

#### 🗄️ Migrations
- `2026_05_14_000001_create_audit_logs_table`
- `2026_05_14_000002_add_two_factor_to_users_table`

---

## [2.3.0] — 2026-05-03

### Social Media AI Manager

#### ✨ Added
- **Social Media AI Manager** — 7 platforms (Instagram, Facebook, Twitter/X, LinkedIn, Reddit, Google My Business, WhatsApp Business)
  - AI-generated captions with A/B variations
  - Multi-platform post scheduling
  - Platform-specific tone and character limits
- **Leads stats endpoint** — `GET /api/dashboard/leads/stats` with 7-day trend, by-status breakdown, conversion rate

#### 🐛 Fixed
- Dashboard widgets now show real data (previously placeholders)
- Blog SPA fallback for dynamically created slugs
- Duplicate `| TechGeekStudio` title suffix removed from 21 pages (meta title deduplication)

---

## [2.2.0] — 2026-03-06

### Contact & API Fixes

#### 🐛 Fixed
- Contact form field name mismatch (`new_password` vs `password` in `AuthController`)
- Admin email config key corrected (`services.admin.email`)

---

## [2.1.0] — 2026-03-04

### Blog Image Generation + CI Pipeline

#### ✨ Added
- **Auto-generate blog featured images** — priority chain: DALL-E 3 → Unsplash → Pexels; keyed by `OPENAI_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`
- **Automated deploy workflow** — GitHub Actions CI for Hostinger; TypeScript check + Laravel test suite on every push

#### 📝 Documentation
- Professional README, CONTRIBUTING.md, SECURITY.md, DEPLOYMENT.md
- Contributor guidelines and security disclosure policy

---

## [2.0.0] — 2026-03-04 🚀

### Initial Public Release

#### ✨ Added — Frontend (Next.js 16)
- Full public website with 40+ pages (static export compatible)
- 11 service detail pages using `ServiceDetailTemplate` component
- 15 India city location landing pages with SEO optimization
- AI Chatbot (Alex) with 14+ keyword responses and smart offline fallback
- Blog system with categories, reading time, and search
- Portfolio with case studies and filterable gallery
- Pricing page with tiered packages
- Contact form with lead scoring integration
- WhatsApp floating button integration
- Dark neon theme: `#0AFF9D` · `#7B2FFF` · `#FF3CAC`
- Framer Motion animations throughout
- Fully responsive — mobile, tablet, desktop

#### ✨ Added — Admin Dashboard (10 Panels)
- Overview panel with live stats (leads, revenue, views, conversion)
- Blog Manager with AI-generate, create, edit, publish workflow
- Portfolio Manager with case study uploads
- Leads & CRM with Kanban board and lead scoring (0–100)
- AI Content Studio: Blog Writer, Meta Generator, Social Captions, Email Writer, Ad Copy
- WhatsApp Automation with webhook management and bulk messaging
- Invoice Manager with create, send, track, GST support
- Email Campaigns dispatcher
- SEO Autopilot with keyword tracking and PageSpeed integration
- Settings panel for API keys, AI provider toggle, SMTP config

#### ✨ Added — Backend (Laravel 12)
- 68 REST API endpoints across 14 controllers
- 19 Eloquent models with relationships
- Laravel Sanctum token authentication
- `AiProviderService` — 6 switchable providers (Claude, OpenAI, Gemini, Grok, Groq, OpenRouter)
- `ChatbotService` — AI chat with context-aware responses
- `LeadScoringService` — automatic 0–100 lead scoring
- `WhatsappService` — Meta Cloud API integration
- `SeoAutopilotService` — autonomous daily/weekly SEO pipeline
- `HumanToneContentService` — AI blog generation with 40+ humanization substitutions
- `EnvironmentManager` — masked API key storage in `.env`
- `SeoTelemetryService` — SerpAPI + DataForSEO + PageSpeed integration stubs
- 19 database migrations
- MySQL (production) + SQLite (dev) support
- CORS, security headers, CSP, HSTS middleware stack

#### ✨ Added — DevOps
- Static export build pipeline (`NEXT_EXPORT=true`)
- `.htaccess` for Apache SPA routing + security headers + asset caching
- Production `.env` templates with Hostinger configuration

---

## [1.0.0] — 2026-02-24

### Internal Development Build
- Initial project scaffold (Next.js + Laravel monorepo)
- Basic routing structure established
- Development environment configured
