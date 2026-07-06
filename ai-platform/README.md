# TechGeekStudio AI Platform

Multi-model AI platform that intelligently routes requests to GPT-4o, Claude, and Gemini.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Nginx (Reverse Proxy)             │
│              SSL Termination + Rate Limiting         │
└──────────────┬──────────────────────┬───────────────┘
               │                      │
    ┌──────────▼──────────┐  ┌────────▼──────────────┐
    │  Next.js Frontend   │  │   Express.js Backend   │
    │  (Port 3000)        │  │   (Port 4000)          │
    └─────────────────────┘  └────────────────────────┘
                                       │
              ┌────────────────────────┼──────────────┐
              │                        │              │
    ┌─────────▼──────┐    ┌───────────▼────┐  ┌──────▼──────┐
    │   PostgreSQL    │    │     Redis       │  │   AWS S3    │
    │   (Port 5432)  │    │   (Port 6379)  │  │  Compatible │
    └────────────────┘    └────────────────┘  └─────────────┘
                                       │
              ┌────────────────────────┼──────────────┐
              │                        │              │
    ┌─────────▼──────┐    ┌───────────▼────┐  ┌──────▼──────┐
    │  OpenAI GPT    │    │  Anthropic      │  │  Google     │
    │  (Chat, Image) │    │  Claude         │  │  Gemini     │
    └────────────────┘    └────────────────┘  └─────────────┘
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- API keys: OpenAI, Anthropic, Google Gemini
- Google OAuth credentials
- Stripe account
- S3-compatible storage

### Setup

```bash
# 1. Clone and enter directory
cd ai-platform

# 2. Copy environment file
cp .env.example .env
# Edit .env with your actual values

# 3. Start with Docker
docker-compose up -d

# 4. Run database migrations
docker-compose exec backend npm run db:migrate

# 5. Seed initial data
docker-compose exec backend npm run db:seed
```

### Development (without Docker)

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/login | Login |
| GET | /api/v1/auth/google | Google OAuth |
| GET | /api/v1/chats | List chats |
| POST | /api/v1/chats | Create chat |
| POST | /api/v1/chats/:id/messages | Send message (SSE streaming) |
| POST | /api/v1/ai/image/generate | Generate image |
| GET | /api/v1/billing/plans | List plans |
| POST | /api/v1/billing/subscribe | Stripe checkout |

## AI Routing Logic

| Request Type | Provider | Model |
|-------------|----------|-------|
| Code, debugging, review | Anthropic | Claude Sonnet |
| SEO, technical analysis | Anthropic | Claude Sonnet |
| Business, marketing, content | OpenAI | GPT-4o-mini |
| General chat | OpenAI | GPT-4o-mini |
| Image generation | OpenAI | DALL-E 3 |
| Image/video analysis | Google | Gemini 1.5 Pro |
| Manual override | Any | User selected |

## Production Deployment

```bash
docker-compose -f docker-compose.prod.yml up -d
```

Set these env vars for production:
- `NODE_ENV=production`
- `CORS_ORIGIN=https://yourdomain.com`
- `GOOGLE_CALLBACK_URL=https://yourdomain.com/api/v1/auth/google/callback`
