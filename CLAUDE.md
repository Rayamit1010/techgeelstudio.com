# TechGeekStudio — Claude Code Context

## Project Stack
- **Frontend**: Next.js 16 STATIC EXPORT at `B:/Techgeekstudio/frontend` (port 3001)
- **Backend**: Laravel 12 at `B:/Techgeekstudio/backend` (`composer.json` requires PHP ^8.2)
- **Production**: Hostinger shared hosting at `techgeekstudio.com`
- **Deploy**: GitHub Actions (push to `main` → auto build + SFTP deploy)

## Server SSH Access
Credentials are NEVER stored in this repo. Read them from the environment, the same
way `deploy_ci.py` and `.github/workflows/daily-blog-publish.yml` already do.

- Host / port / user: `SFTP_HOST`, `SFTP_PORT`, `SFTP_USER` (defaults live in `deploy_ci.py`)
- Password: `SFTP_PASSWORD` — GitHub Actions secret, or a local gitignored file
  (`deploy_backend.py:_password()` shows the lookup order). Key auth via `SFTP_KEY_PATH`.
- Web root: `/home/{SFTP_USER}/domains/techgeekstudio.com/public_html`
- Laravel base: `{web_root}/api`
- DB: host `127.0.0.1`, database `{SFTP_USER}_Techgeekstudio` (capital T), user = same.
  Password lives only in the server's `api/.env` as `DB_PASSWORD` — never here, and
  `deploy_backend.py` refuses to upload any environment file.

> ⚠️ The SSH and DB passwords used to be written out in this file, so they are in git
> history and must be treated as compromised until rotated on the server and in the
> `SFTP_PASSWORD` GitHub Actions secret. History was deliberately not rewritten —
> rotation is what makes the leaked values worthless. Do not paste live credentials
> back into a tracked file; see `.gitignore` for where they belong.

## Critical Python/SSH Patterns
- **Always use heredoc**: `python - << 'PYEOF' ... PYEOF` not `python -c "..."` (Windows quote issues)
- **Unicode output**: use `sys.stdout.buffer.write(text.encode('utf-8'))` not `print()` (cp1252 fails on ₹/→/emoji)
- **SFTP file ops**: always binary mode `sftp.open(path, 'rb'/'wb')` then `.decode('utf-8', errors='replace')`
- **PHP on server**: write to `/tmp/script.php` via SFTP, run with `php /tmp/script.php`, then `rm`
- **Background cmds**: output files are always empty on Windows — run foreground or use PowerShell

## Build & Deploy
- Build: `cd frontend && set NEXT_EXPORT=true && npm run build` (NEXT_EXPORT=true is REQUIRED)
- Local deploy: set `$env:SFTP_*` vars in PowerShell, then `python deploy_ci.py`
- GH Actions deploy: just `git push origin main` — triggers `push: branches: [main]` workflow
- Deploy script auto-cleans orphaned blog HTML dirs after each build (in `deploy_ci.py`)

## Email Configuration
- Mailer: SMTP `smtp.hostinger.com` port **587** TLS (NOT 465/SSL — that fails auth)
- Admin: `hello@techgeekstudio.com` | CC: `rayamit1010@gmail.com`
- DKIM: keys at `storage/dkim/private.pem`, listener at `app/Listeners/DkimSigningListener.php`
- DKIM DNS record: ADDED ✅ — propagated on Google/Cloudflare/Hostinger DNS (June 2026)

## Known Bugs Fixed This Session
- `FreeAuditClient.tsx` was posting to `/api/contact` (404) → fixed to `/api/leads`
- `ContactClient.tsx` had location "Bengaluru" → fixed to "Mumbai" (matches schema)
- `Footer.tsx` had location "Bengaluru" → fixed to "Mumbai"
- Blog race condition (duplicates): Cache::lock + withoutOverlapping in SeoAutopilot
- Storage symlink was missing → created `api/public/storage → api/storage/app/public`
- Mobile: duplicate WhatsApp widget → WhatsAppButton hidden on ≤960px (ChatWidget has its own)
- Mobile: ChatWidget buttons were inside MobileBottomNav (64px) zone → moved above it
- MobileBottomNav "Audit" CTA fired popup CustomEvent → changed to router.push('/free-audit')

## Blog Automation
- Cron: `seo:autopilot --phase=daily` at 06:00 UTC via `routes/console.php`
- AI provider: `AI_PROVIDER=groq` (FREE — Llama 3.3 70B, ~0.5s response, switched June 2026)
- **PHP NOTE**: do not run bare `php artisan` over SSH — the default CLI on the
  box has historically been older than Laravel needs. Use the same binary the
  deploy tooling uses, and treat that as the single source of truth:
  `deploy_backend.py` → `PHP_CLI = /opt/alt/php84/usr/bin/php`.
  (This note previously said php82. `deploy_backend.py` moved to php84 and the
  note did not follow, so it was sending people to a different runtime than the
  deploys were using. `backend/scripts/patch_php81.php` is a leftover from the
  8.1 era and is no longer invoked by anything — check before trusting it.)
- Dedup guard: `Cache::lock` + `persistGeneratedBlog()` title/keyword check prevents duplicates
- Keywords: 60 total, diversified across all services (was over-concentrated on mobile app)
- Author: User #1 name changed to "Amit Ray" — all 51 blogs authored by Amit Ray

## Analytics & Tracking
- GA4: `G-2EWTKRB03K` | Stream: `14886713201` | Property: `538032190`
- Conversion events: `lib/analytics.ts` — `trackLeadFormSubmit`, `trackWhatsAppClick`, etc.
- No Facebook Pixel (skipped — not running Meta Ads)
- Microsoft Clarity installed (heatmaps) — check dashboard for behavior data

## Architecture Notes
- Static export: new blogs published via API are NOT in static pages until next build
- Blog SPA fallback: `.htaccess` rewrites unknown `/blog/[slug]/` → `/blog/_placeholder/index.html`
- Service pages: `hideSchemas: true` prevents duplicate JSON-LD (schemas added in each page file)
- `lib/faq-data.ts` — FAQ data keyed by page slug for FAQSection component
- `lib/analytics.ts` — GA4 conversion event helpers (added June 2026)

## SEO Status (June 2026)
- Sitemap: 110 valid URLs, clean (no duplicate blog entries)
- DKIM: fully live ✅ — propagated on all DNS servers
- Blogs: 53 published, all with 45-65 char titles + 120-155 char descriptions
- IndexNow: key `ab654fd9561295fe968b4b09d6c53103.txt` at web root
- GSC: "Validate Fix" clicked for all issues — expect resolution in 1–4 weeks
- Blog automation: running daily at 06:00 UTC, 2 blogs/day, Groq (free)
