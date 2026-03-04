# TechGeekStudio — Complete Deployment Guide

## Architecture Overview

```
Frontend (Next.js 14)   → Hostinger (static) OR Vercel (full features)
Backend (Laravel 11)    → Hostinger Business PHP Hosting
Database (MySQL)        → Hostinger MySQL (bundled with plan)
AI Provider             → Claude (Anthropic) OR OpenAI — switch via .env
```

---

## 1. Backend Deployment (Hostinger PHP Hosting)

### Step 1: Upload Backend Files

Upload the **contents** of `/backend` to your Hostinger `public_html/api` folder OR to a subdomain like `api.techgeekstudio.in`.

**File Manager path:** `public_html/api/`

> Only upload the `public/` folder's contents to `public_html/` and everything else to a folder above it, or use a subdomain.

**Recommended structure on Hostinger:**
```
/home/user/
  techgeekstudio/          ← Laravel root (NOT public_html)
    app/
    config/
    routes/
    ...
  public_html/             ← Only the /public folder contents here
    index.php
    .htaccess
```

### Step 2: Configure .env on Server

SSH into Hostinger or use File Manager to edit `.env`:

```env
APP_NAME="TechGeekStudio"
APP_ENV=production
APP_KEY=base64:YOUR_KEY_HERE
APP_DEBUG=false
APP_URL=https://api.techgeekstudio.in

# Database (from Hostinger MySQL panel)
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=your_db_name
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password

# Mail (Hostinger email)
MAIL_MAILER=smtp
MAIL_HOST=mail.techgeekstudio.in
MAIL_PORT=465
MAIL_USERNAME=hello@techgeekstudio.in
MAIL_PASSWORD=your_email_password
MAIL_ENCRYPTION=ssl
MAIL_FROM_ADDRESS=hello@techgeekstudio.in

# ============================================
# AI PROVIDER — Change this to switch AI
# ============================================
AI_PROVIDER=claude

CLAUDE_API_KEY=sk-ant-api03-YOUR_KEY_HERE
CLAUDE_MODEL=claude-sonnet-4-6

OPENAI_API_KEY=sk-YOUR_KEY_HERE
OPENAI_MODEL=gpt-4o

# Frontend
FRONTEND_URL=https://techgeekstudio.in
FRONTEND_REVALIDATE_SECRET=your-secret-here

# Admin email (receives lead notifications)
ADMIN_EMAIL=hello@techgeekstudio.in
```

### Step 3: Run Migrations via SSH

```bash
ssh username@server
cd ~/techgeekstudio
php artisan migrate --force
php artisan db:seed --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### Step 4: Generate App Key

```bash
php artisan key:generate --force
```

### Step 5: Set Permissions

```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

---

## 2A. Frontend Deployment — Option A: Hostinger Static

Best for: Simple, cost-free hosting on Hostinger.
Limitation: No ISR — you must re-deploy after content changes.

### Step 1: Update .env.local

```env
NEXT_PUBLIC_BACKEND_URL=https://api.techgeekstudio.in
NEXT_PUBLIC_SITE_URL=https://techgeekstudio.in
REVALIDATE_SECRET=your-secret-here
NEXT_EXPORT=true
```

### Step 2: Build Static Export

```bash
cd frontend
npm run build:static
```

This runs `NEXT_EXPORT=true next build` and generates the `/out` folder.

### Step 3: Upload to Hostinger

Upload all contents of the `/out` folder to `public_html/` on Hostinger.

The `.htaccess` file in `public/` will be included in the build and handles routing.

### Step 4: After Content Updates

Whenever you publish new blog posts or update portfolio items, run:
```bash
npm run build:static
```
Then re-upload the `/out` folder.

---

## 2B. Frontend Deployment — Option B: Vercel (Recommended for Full Features)

Best for: Instant content updates (ISR), better performance, no re-deployment needed for new blog posts.

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/techgeekstudio.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import from GitHub
3. Set **Root Directory** to `frontend`
4. Add Environment Variables:
   - `NEXT_PUBLIC_BACKEND_URL` = `https://api.techgeekstudio.in`
   - `NEXT_PUBLIC_SITE_URL` = `https://techgeekstudio.in`
   - `REVALIDATE_SECRET` = `your-secret-here`
   - *(Do NOT set `NEXT_EXPORT` on Vercel — leave unset for full SSR/ISR)*

### Step 3: Point Domain to Vercel

In Hostinger DNS settings, add CNAME record:
- `techgeekstudio.in` → point to Vercel (use Vercel custom domain settings)

---

## 3. Switching AI Providers

**Zero code changes needed.** Just update your `.env` file on the server:

### Use Claude (Anthropic):
```env
AI_PROVIDER=claude
CLAUDE_API_KEY=sk-ant-api03-YOUR_KEY_HERE
CLAUDE_MODEL=claude-sonnet-4-6
```

### Use OpenAI:
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-YOUR_KEY_HERE
OPENAI_MODEL=gpt-4o
```

Then run `php artisan config:cache` on the server.

You can also change this from the **Dashboard → Settings → AI Provider** page.

---

## 4. Setting Up Cron Job on Hostinger

For scheduled tasks (SEO rank checking, scheduled blog posts):

In Hostinger cPanel → Cron Jobs, add:
```
* * * * * /usr/local/bin/php /home/user/techgeekstudio/artisan schedule:run >> /dev/null 2>&1
```

---

## 5. Admin Dashboard Access

After deployment:
- URL: `https://techgeekstudio.in/login`
- Email: `admin@techgeekstudio.com`
- Password: `TechGeek@2025!`

**⚠️ Change the password immediately after first login** via Dashboard → Settings → Profile.

---

## 6. Local Development

### Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
# Runs at http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
# Edit .env.local — set NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
npm run dev
# Runs at http://localhost:3000
```

---

## 7. File Structure

```
B:/Techgeekstudio/
├── backend/                    # Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   │   ├── AuthController.php
│   │   │   ├── BlogController.php
│   │   │   ├── PortfolioController.php
│   │   │   ├── LeadController.php
│   │   │   ├── ChatbotController.php
│   │   │   ├── PageContentController.php
│   │   │   ├── SeoController.php
│   │   │   └── AnalyticsController.php
│   │   ├── Services/
│   │   │   ├── AiProviderService.php    ← Dual AI (Claude/OpenAI)
│   │   │   ├── ChatbotService.php
│   │   │   └── HumanToneContentService.php
│   │   └── Models/
│   ├── database/migrations/
│   ├── routes/api.php                   ← 40+ API endpoints
│   └── .env                             ← AI keys here
│
├── frontend/                   # Next.js 14
│   ├── app/
│   │   ├── page.tsx                     ← Homepage
│   │   ├── about/, contact/, pricing/
│   │   ├── services/ (+ 5 sub-pages)
│   │   ├── portfolio/, blog/
│   │   ├── (auth)/login/
│   │   └── dashboard/                   ← Full admin panel
│   ├── components/
│   │   ├── layout/ (Navbar, Footer)
│   │   ├── sections/ (9 homepage sections)
│   │   ├── chatbot/ (ChatWidget)
│   │   ├── templates/ (ServiceDetailTemplate)
│   │   └── dashboard/ (BlogEditor)
│   ├── contexts/AuthContext.tsx
│   ├── lib/api.ts
│   └── hooks/useScrollAnimation.ts
│
└── DEPLOYMENT.md               ← This file
```

---

## 8. Support

- **GitHub Issues:** Report bugs at your repository
- **Admin panel:** `https://techgeekstudio.in/login`
- **API health check:** `https://api.techgeekstudio.in/api/health`
