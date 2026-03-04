# Changelog

All notable changes to TechGeekStudio will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.0.0] — 2025-03-04 🚀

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
- 12 REST API controllers
- 11 Eloquent models with relationships
- Laravel Sanctum cookie-based authentication
- `AiProviderService` — switchable OpenAI / Anthropic Claude
- `ChatbotService` — AI chat with context-aware responses
- `LeadScoringService` — automatic 0–100 lead scoring
- `WhatsappService` — Meta Cloud API integration
- 14 database migrations
- SQLite (dev) + MySQL (production) support
- CORS configured for production domain

#### ✨ Added — DevOps
- Static export build pipeline (`NEXT_EXPORT=true`)
- `.htaccess` for Apache SPA routing + GZIP + caching
- Production `.env` templates with Hostinger configuration
- GitHub Actions CI (TypeScript check + Laravel tests)

---

## [1.0.0] — 2025-02-24

### Internal Development Build
- Initial project scaffold (Next.js + Laravel monorepo)
- Basic routing structure established
- Development environment configured
