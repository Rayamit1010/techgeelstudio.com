<div align="center">

<img src="https://img.shields.io/badge/TechGeekStudio-AI%20Marketing%20Platform-0AFF9D?style=for-the-badge&logo=rocket&logoColor=white" alt="TechGeekStudio" />

# TechGeekStudio

### 🚀 India's AI-Powered Digital Marketing Agency Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white)](https://laravel.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![PHP](https://img.shields.io/badge/PHP-8.2-777BB4?style=flat-square&logo=php&logoColor=white)](https://php.net)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-Proprietary-lightgrey?style=flat-square)](LICENSE)

A full-stack digital marketing agency platform with AI chatbot, CRM dashboard, invoice management, WhatsApp automation, and AI Content Studio — built for scale and deployed on Hostinger.

[🌐 Live Site](https://techgeekstudio.com) · [📊 Dashboard](https://techgeekstudio.com/dashboard) · [🐛 Report Bug](https://github.com/Rayamit1010/techgeelstudio.com/issues/new?template=bug_report.md) · [💡 Request Feature](https://github.com/Rayamit1010/techgeelstudio.com/issues/new?template=feature_request.md)

</div>

---

## ✨ Features

### 🌐 Public Website (40+ Pages)
| Feature | Details |
|---|---|
| 🏠 **Homepage** | Animated hero, counter stats, testimonials, blog preview |
| 🛠️ **11 Service Pages** | SEO, PPC, Social Media, Web Design, Content, Graphic Design, Shopify, App Dev, CRM, CMS, UI/UX |
| 📍 **15 Location Pages** | Mumbai, Delhi, Bangalore, Chennai, Hyderabad + 10 more cities |
| 📝 **Blog System** | Categories, search, reading time, AI-generated content |
| 💼 **Portfolio** | Case studies, results, filterable gallery |
| 💬 **AI Chatbot (Alex)** | 14+ service keyword responses, smart offline fallback |
| 📱 **WhatsApp Integration** | Floating button + Cloud API automation |
| 🎯 **Lead Capture** | Smart contact form with lead scoring |

### 🔐 Admin Dashboard (10 Panels)
| Panel | Features |
|---|---|
| 📊 **Overview** | Live stats: leads, revenue, blog views, conversion rate |
| ✍️ **Blog Manager** | Create, edit, AI-generate, schedule, publish |
| 🖼️ **Portfolio Manager** | Upload case studies with results |
| 👥 **Leads & CRM** | Kanban board, lead scoring (0–100), priority tags |
| 🤖 **AI Content Studio** | Blog Writer · Meta Generator · Social Captions · Email Writer · Ad Copy |
| 💬 **WhatsApp Automation** | Manage leads, send messages, webhook setup |
| 🧾 **Invoice Manager** | Create, send, track paid/overdue with GST support |
| 📧 **Email Campaigns** | SMTP-based campaign dispatcher |
| 🔍 **SEO Autopilot** | Keyword tracking, PageSpeed, Google Search Console |
| ⚙️ **Settings** | API keys, AI provider toggle, SMTP config |

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript 5 | App Router, SSR / Static Export |
| **Styling** | Tailwind CSS 4, Framer Motion | Dark neon theme, animations |
| **Backend** | Laravel 12, PHP 8.2 | REST API, business logic |
| **Auth** | Laravel Sanctum | Cookie-based token auth |
| **Database** | SQLite (dev) / MySQL (prod) | 14 migrations |
| **AI** | OpenAI GPT-4o / Anthropic Claude | Configurable AI provider |
| **Messaging** | Meta WhatsApp Cloud API | Lead automation |
| **Email** | SMTP (Hostinger) | Campaigns + notifications |
| **Deployment** | Hostinger (static export + PHP hosting) | Production |

### 🎨 Design System
```
Primary:    #0AFF9D  (Mint Green)
Secondary:  #7B2FFF  (Violet)
Accent:     #FF3CAC  (Hot Pink)
Background: #0A0A0F  (Near Black)
```

---

## 📁 Project Structure

```
techgeekstudio/
│
├── 📦 frontend/                    # Next.js 16 — Public website + Dashboard
│   ├── app/
│   │   ├── (auth)/login/           # Auth layout + login page
│   │   ├── about/                  # About page
│   │   ├── blog/[slug]/            # Blog post (SSG)
│   │   ├── contact/                # Contact + lead form
│   │   ├── dashboard/              # Protected admin dashboard
│   │   │   ├── ai-studio/          # AI Content Studio
│   │   │   ├── blogs/              # Blog CRUD
│   │   │   ├── invoices/           # Invoice management
│   │   │   ├── leads/              # CRM + Kanban
│   │   │   ├── portfolio/          # Portfolio manager
│   │   │   ├── seo/                # SEO Autopilot
│   │   │   └── whatsapp/           # WhatsApp automation
│   │   ├── locations/[city]/       # 15 city landing pages (SSG)
│   │   ├── portfolio/[slug]/       # Portfolio case studies (SSG)
│   │   ├── pricing/                # Pricing page
│   │   └── services/               # 11 service pages
│   ├── components/
│   │   ├── chatbot/ChatWidget.tsx  # AI chatbot with smart fallback
│   │   ├── layout/                 # Navbar, Footer
│   │   ├── sections/               # Reusable page sections
│   │   └── templates/              # ServiceDetailTemplate
│   ├── lib/
│   │   ├── api.ts                  # Typed API client
│   │   ├── faq-data.ts             # FAQ data by page slug
│   │   └── location-data.ts        # 15 city data objects
│   └── public/                     # Static assets + .htaccess
│
└── 🔧 backend/                     # Laravel 12 REST API
    ├── app/
    │   ├── Http/Controllers/Api/   # 12 API controllers
    │   ├── Models/                 # 11 Eloquent models
    │   └── Services/               # AI · WhatsApp · Lead Scoring
    ├── database/migrations/        # 14 migrations
    ├── routes/api.php              # All API routes
    └── config/cors.php             # CORS for production domain
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PHP 8.2+
- Composer 2+
- Git

### 1. Clone

```bash
git clone https://github.com/Rayamit1010/techgeelstudio.com.git
cd techgeelstudio.com
```

### 2. Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate

# Create admin user
php artisan tinker
>>> \App\Models\User::create([
...   'name' => 'Admin',
...   'email' => 'admin@example.com',
...   'password' => bcrypt('password'),
...   'role' => 'admin'
... ]);
>>> exit

php artisan serve
# → http://localhost:8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit: NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
npm run dev
# → http://localhost:3001
```

### 4. Access

| URL | Description |
|---|---|
| http://localhost:3001 | Public website |
| http://localhost:3001/dashboard | Admin dashboard |
| http://localhost:3001/login | Admin login |
| http://localhost:8000/api/ping | API health check |

> Default credentials: `admin@example.com` / `password`

---

## 🌍 Deployment (Hostinger)

### Build Static Frontend

```bash
cd frontend
NEXT_PUBLIC_BACKEND_URL=https://api.techgeekstudio.com \
NEXT_PUBLIC_SITE_URL=https://techgeekstudio.com \
NEXT_EXPORT=true npm run build
# Output: frontend/out/ → upload to public_html/
```

### Backend on Hostinger (SSH)

```bash
cd ~/public_html/api
composer install --optimize-autoloader --no-dev
cp .env.production .env
php artisan config:cache && php artisan route:cache
php artisan migrate --force
```

> 📖 Full guide: [DEPLOYMENT.md](DEPLOYMENT.md)

---

## 🔌 API Reference

### Public Endpoints
```http
GET  /api/ping                     # Health check
POST /api/auth/login               # Admin authentication
GET  /api/blogs                    # List published blogs
GET  /api/blogs/{slug}             # Single blog post
GET  /api/portfolio                # Portfolio items
POST /api/leads                    # Submit contact / lead form
POST /api/chatbot/message          # AI chatbot message
GET  /api/whatsapp/webhook         # WhatsApp webhook verification
POST /api/whatsapp/webhook         # WhatsApp incoming messages
```

### Protected Endpoints _(Sanctum token required)_
```http
GET  /api/dashboard/blogs          # All blogs
POST /api/dashboard/blogs          # Create blog
POST /api/dashboard/blogs/generate # AI-generate blog post
PUT  /api/dashboard/blogs/{id}     # Update blog
GET  /api/dashboard/leads          # All CRM leads
PUT  /api/dashboard/leads/{id}     # Update lead status
GET  /api/dashboard/invoices       # Invoice list
POST /api/dashboard/invoices       # Create invoice
POST /api/dashboard/ai/generate    # AI content generation
POST /api/dashboard/whatsapp/send  # Send WhatsApp message
POST /api/dashboard/email/dispatch # Send email campaign
GET  /api/dashboard/analytics      # Dashboard statistics
```

---

## ⚙️ Environment Variables

### Frontend (`frontend/.env.local`)
| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_BACKEND_URL` | `http://localhost:8000` | Laravel API base URL |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3001` | Frontend base URL |
| `NEXT_EXPORT` | — | Set `true` for static export build |

### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `AI_PROVIDER` | ✅ | `claude` or `openai` |
| `CLAUDE_API_KEY` | ⚡ | Anthropic API key |
| `OPENAI_API_KEY` | ⚡ | OpenAI API key |
| `WHATSAPP_TOKEN` | Optional | Meta WhatsApp Cloud API token |
| `DB_DATABASE` | ✅ prod | MySQL database name |
| `DB_USERNAME` | ✅ prod | MySQL username |
| `DB_PASSWORD` | ✅ prod | MySQL password |
| `MAIL_HOST` | ✅ | SMTP host |
| `MAIL_PASSWORD` | ✅ | SMTP password |

> ⚡ At least one AI provider key required for chatbot and content generation.

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/AmazingFeature`
3. Commit: `git commit -m 'feat: add AmazingFeature'`
4. Push: `git push origin feature/AmazingFeature`
5. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) for full guidelines.

---

## 🔒 Security

Found a vulnerability? Please report responsibly — see [SECURITY.md](SECURITY.md).
Do **not** open a public issue for security bugs.

---

## 📄 License

Proprietary software. All rights reserved.

© 2025 TechGeekStudio — [techgeekstudio.com](https://techgeekstudio.com)

---

<div align="center">

**Built with ❤️ in India 🇮🇳**

[![Website](https://img.shields.io/badge/Website-techgeekstudio.com-0AFF9D?style=flat-square&logo=google-chrome)](https://techgeekstudio.com)
[![Email](https://img.shields.io/badge/Email-hello%40techgeekstudio.com-7B2FFF?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@techgeekstudio.com)

</div>
