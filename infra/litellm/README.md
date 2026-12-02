# TechGeekStudio LiteLLM staging gateway

This directory is the reversible Phase 3 staging layer. It does not change
the live provider path until the gateway passes contract tests and a canary.

## Start locally

1. Copy `.env.example` to `.env`.
2. Set `POSTGRES_PASSWORD`, `LITELLM_MASTER_KEY`, and provider keys locally.
3. Run `docker compose -f docker-compose.staging.yml up -d`.
4. Verify the proxy is reachable on `http://127.0.0.1:4000/health/liveliness`.

Never commit `.env`, provider keys, or the master key.

## Application canary

Set these only in a staging environment:

```text
AI_PROVIDER=litellm
LITELLM_BASE_URL=https://<private-gateway-host>/v1
LITELLM_API_KEY=<scoped-virtual-key>
LITELLM_MODEL=techgeek-reasoning
```

Rollback is immediate: restore the previous `AI_PROVIDER` value and remove the
LiteLLM variables. Existing direct-provider fallback code remains intact.

## Promotion gates

- proxy health and `/v1/models` succeed;
- DeepSeek reasoning and fast aliases return valid responses;
- JSON/tool-call contract tests pass;
- timeout/rate-limit fallback tests pass;
- PII redaction and log-scrubbing tests pass;
- read-only agents pass a canary cycle;
- no public outbound actions are enabled during canary.
