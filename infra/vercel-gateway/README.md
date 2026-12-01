# TechGeekStudio AI Gateway

Small OpenAI-compatible Vercel Functions gateway for the DeepSeek provider.

Required production environment variables:

- `GATEWAY_API_KEY` — private key used by TechGeekStudio services.
- `DEEPSEEK_API_KEY` — provider key, stored only in Vercel environment settings.

Optional model overrides:

- `DEEPSEEK_REASONING_MODEL` (default `deepseek-reasoner`)
- `DEEPSEEK_FAST_MODEL` (default `deepseek-chat`)

Endpoints:

- `GET /api/health/liveliness`
- `GET /api/v1/models`
- `POST /api/v1/chat/completions`

The gateway is stateless and does not expose provider credentials to callers.
