# Changelog

All notable changes to TechGeekStudio will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
