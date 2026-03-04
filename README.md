<div align="center">

# TechGeekStudio

### India's AI-Powered Digital Marketing Agency Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![Laravel](https://img.shields.io/badge/Laravel-12-red?logo=laravel)](https://laravel.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![PHP](https://img.shields.io/badge/PHP-8.2-purple?logo=php)](https://php.net)
[![License](https://img.shields.io/badge/License-Proprietary-lightgrey)](LICENSE)

A full-stack digital marketing agency website with AI chatbot, CRM dashboard, invoice management, WhatsApp automation, and AI content studio.

[Live Site](https://techgeekstudio.com) · [Dashboard](https://techgeekstudio.com/dashboard) · [Report Bug](https://github.com/YOUR_USERNAME/techgeekstudio/issues)

</div>

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, Framer Motion |
| **Backend** | Laravel 12, PHP 8.2, Sanctum API Auth |
| **Database** | SQLite (dev) / MySQL (production) |
| **AI** | OpenAI GPT-4o / Anthropic Claude (configurable) |
| **Styling** | Dark neon theme — `#0AFF9D` mint · `#7B2FFF` violet · `#FF3CAC` pink |
| **Deployment** | Hostinger (static export) or Vercel + Hostinger |

---

## Features

### Public Website (36 pages)
- 🏠 Homepage with animated hero, counter stats, testimonials
- 🛠️ 11 Service pages (SEO, PPC, Social Media, Web Design, Content, Graphic Design, Shopify, App Dev, CRM, CMS, UI/UX)
- 📍 15 Location pages (Mumbai, Delhi, Bangalore, and 12 more cities)
- 📝 Blog with categories, search, reading time, AI-generated content
- 💼 Portfolio with case studies and results
- 💬 AI Chatbot (Alex) with smart fallback — 14+ service keyword responses
- 📱 WhatsApp floating button
- 📋 Lead capture form

### Admin Dashboard (10 panels)
- 📊 Overview with live stats
- ✍️ Blog Manager — create, edit, AI-generate, publish
- 🖼️ Portfolio Manager
- 👥 Leads & CRM — Kanban board, lead scoring (0–100), priority
- 🤖 AI Content Studio — Blog Writer, Meta Generator, Social Captions, Email Writer, Ad Copy
- 💬 WhatsApp Automation — leads, send messages, webhook setup
- 🧾 Invoices — create, send, track paid/overdue (GST support)
- 📧 Email Campaigns
- 🔍 SEO Autopilot
- ⚙️ Settings & API Keys

---

## Project Structure

```
techgeekstudio/
├── frontend/          # Next.js 16 — public website + dashboard
│   ├── app/           # App Router pages
│   ├── components/    # Reusable UI components
│   ├── lib/           # API client, utilities
│   └── public/        # Static assets
│
└── backend/           # Laravel 12 REST API
    ├── app/
    │   ├── Http/Controllers/Api/   # API controllers
    │   ├── Models/                 # Eloquent models
    │   └── Services/               # AI, WhatsApp, Lead Scoring
    ├── database/migrations/        # 14 migrations
    └── routes/api.php              # All API routes
```

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- PHP 8.2+
- Composer
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/techgeekstudio.git
cd techgeekstudio
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Environment setup
cp .env.example .env
php artisan key:generate

# Edit .env — set your AI keys (Claude or OpenAI)
# DB_CONNECTION=sqlite is fine for local dev (no MySQL needed)

# Run migrations + seed admin user
php artisan migrate

# Create admin user
php artisan tinker
>>> \App\Models\User::create(['name'=>'Admin','email'=>'admin@example.com','password'=>bcrypt('password'),'role'=>'admin']);
>>> exit

# Start backend
php artisan serve
# → http://localhost:8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Environment setup
cp .env.example .env.local
# Edit .env.local — NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# Start frontend
npm run dev
# → http://localhost:3001
```

### 4. Open in Browser
- **Website:** http://localhost:3001
- **Dashboard:** http://localhost:3001/dashboard
- **API:** http://localhost:8000/api/ping

---

## Deployment (Hostinger)

### Build static frontend
```bash
cd frontend
NEXT_PUBLIC_BACKEND_URL=https://api.yourdomain.com \
NEXT_PUBLIC_SITE_URL=https://yourdomain.com \
NEXT_EXPORT=true npm run build
# Output: frontend/out/  → upload to public_html/
```

### Backend on Hostinger (shared hosting)
```bash
# Via SSH on server
cd ~/public_html/api
composer install --optimize-autoloader --no-dev
php artisan config:cache && php artisan route:cache && php artisan migrate --force
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for the full step-by-step deployment guide.

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| `NEXT_PUBLIC_BACKEND_URL` | frontend | Laravel API base URL |
| `AI_PROVIDER` | backend | `claude` or `openai` |
| `CLAUDE_API_KEY` | backend | Anthropic API key |
| `OPENAI_API_KEY` | backend | OpenAI API key |
| `WHATSAPP_TOKEN` | backend | Meta WhatsApp Cloud API token |
| `DB_*` | backend | MySQL credentials (production) |
| `MAIL_*` | backend | SMTP email credentials |

See `backend/.env.example` and `frontend/.env.example` for full lists.

---

## API Endpoints

### Public
```
GET  /api/ping                    Health check
POST /api/auth/login              Admin login
GET  /api/blogs                   List published blogs
GET  /api/blogs/{slug}            Single blog post
GET  /api/portfolio               Portfolio items
POST /api/leads                   Submit contact form
POST /api/chatbot/message         AI chatbot
GET  /api/whatsapp/webhook        WhatsApp verification
POST /api/whatsapp/webhook        WhatsApp incoming messages
```

### Protected (Sanctum token)
```
GET  /api/dashboard/blogs         List all blogs
POST /api/dashboard/blogs         Create blog
POST /api/dashboard/blogs/generate  AI-generate blog
GET  /api/dashboard/leads         All CRM leads
GET  /api/dashboard/invoices      Invoice management
POST /api/dashboard/whatsapp/send Send WhatsApp message
POST /api/dashboard/email/dispatch Send email campaign
```

---

## License

This project is proprietary software. All rights reserved.

© 2025 TechGeekStudio — [techgeekstudio.com](https://techgeekstudio.com)
