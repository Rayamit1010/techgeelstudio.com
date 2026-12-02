> Standalone preview only. This pull request does not deploy the platform, enable Vercel Git deployments, or provide production database/provider configuration. Use an isolated service if you choose to deploy it manually.

# Get TechGeekStudio AI Fully Working

The code is complete and verified: **frontend builds (21 routes), backend compiles (0 errors).**
The agents and AI routing are correct — they just need a running backend + real API keys to
return live answers. This is the full go-live checklist.

## What works without the backend
The frontend (already live on Vercel) renders every screen: landing, auth, dashboard, chat,
Image/Video Studio, Code Assistant, and all 5 agents (SEO, Marketing, Development, Legal, Finance).

## What the backend unlocks (the "make it actually work" part)
Logging in, chatting, running agents, generating images/video — all call the backend, which routes
to OpenAI / Anthropic / Gemini. No backend = UI shows but no AI responses.

---

## Step 1 — Get your API keys (required)

| Key | Where | Notes |
|-----|-------|-------|
| `OPENAI_API_KEY` | platform.openai.com/api-keys | GPT-4o + DALL·E (paid) |
| `ANTHROPIC_API_KEY` | console.anthropic.com | Claude (paid) |
| `GOOGLE_GEMINI_API_KEY` | aistudio.google.com/app/apikey | Gemini (free tier available) |
| `GOOGLE_CLIENT_ID` / `SECRET` | console.cloud.google.com → Credentials | For Google login (optional) |
| `STRIPE_SECRET_KEY` etc. | dashboard.stripe.com | For billing (optional to start) |
| S3 keys | AWS or Cloudflare R2 | For storing generated images (optional to start) |

**Minimum to see agents work:** just the 3 AI provider keys. The rest can wait.

## Step 2 — Deploy the backend (Render, ~5 min)

The repo has `ai-platform/deployment/render.example.yaml` — a blueprint that provisions the API + Postgres + Redis together.

1. Go to **render.com** → **New** → **Blueprint**
2. Connect this GitHub repo, point it at **`ai-platform/deployment/render.example.yaml`**
3. Render creates the web service, Postgres, and Redis automatically
4. In the backend service → **Environment**, paste your API keys (the `sync:false` ones)
5. Set `CORS_ORIGIN` and `FRONTEND_URL` to your Vercel URL (e.g. `https://tgs-ai-....vercel.app`)

(Prefer Railway? It works too — deploy `ai-platform/backend` via its Dockerfile and add Postgres + Redis plugins.)

## Step 3 — Initialize the database (once)

After the backend is deployed and `DATABASE_URL` is set, run in the service shell:
```bash
npm run db:migrate   # creates all tables
npm run db:seed      # creates admin user + seeds plans
```
Default admin: `admin@techgeekstudio.com` / `ChangeMe123!` — **change it immediately.**

## Step 4 — Point the frontend at the backend

In Vercel → `tgs-ai` project → **Settings → Environment Variables**:
```
NEXT_PUBLIC_API_URL = https://<your-render-backend>.onrender.com/api/v1
```
Then **Redeploy** the frontend. Done — log in and the agents now return live AI answers.

---

## Verify it's working
1. Open the Vercel URL → **Register** an account
2. **New Chat** → ask "Write a Python quicksort" → should stream a Claude response
3. **SEO Agent** → Keyword Research → should stream a structured report
4. **Image Studio** → generate → should return a DALL·E image (needs OpenAI key + S3 for storage)

If a call fails, check the Render backend logs — 401 = missing/invalid API key, 500 = DB not migrated.
