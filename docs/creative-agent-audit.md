# TechGeekStudio Creative Agent — Phase 1 Audit

**Audit date:** 2026-10-21  
**Repository:** `Rayamit1010/techgeelstudio.com` (`main`, commit `8d64afe`)  
**Scope:** Repository-only inspection. No production code was changed. Hostinger runtime, external provider dashboards, generated media quality, and live credentials were not available for verification.

## Executive summary

The repository contains a functioning agency platform, not merely a prototype: Laravel 12 backend, Next.js 16 frontend, a separate Node social-autopilot, deterministic branded image/carousel rendering, FFmpeg-based Reel assembly, Meta publishing, AI provider fallback, dashboards, agent records, and extensive operational documentation.

The current creative system is primarily a **single-brand, deterministic social publishing pipeline**. It is not yet a multi-tenant creative production studio with editable timelines, reference analysis, brand memory, cost-aware model routing, or outcome-driven experimentation. The highest-value next step is to harden the existing social engine around client isolation and structured creative data before adding more agents or providers.

## Verified architecture

```text
Next.js 16 / React 19 frontend
        │ Axios / dashboard and public APIs
        ▼
Laravel backend + MySQL-oriented migrations
  auth, CRM, blogs, invoices, agents, analytics, AI services
        │
        ├── hPanel cron → Laravel scheduler / agent runner
        ├── Node social-autopilot (separate process)
        │     topics/strategy → render.js → video.js → publish.js
        │     → Facebook / Instagram / optional Threads / LinkedIn
        │     → SFTP-hosted media + social_posts dashboard mirror
        └── external AI / Meta / messaging / payments integrations
```

## Feature and dependency inventory

| Area | Verified implementation | Status |
|---|---|---|
| Frontend | `frontend/`, Next.js 16.3.4, React 19, Tailwind 4, GSAP | Present |
| Backend | `backend/`, Laravel, PHP, Vite | Present |
| AI | Laravel AI service with Gemini/OpenRouter/Groq/OpenAI/Claude configuration and tests | Present; verify deployed keys/models externally |
| Social agent | `social-autopilot/index.js`, `topics.js`, `strategy.js`, `history.js`, `insights.js` | Present |
| Static creative | `render.js`, Sharp, embedded Poppins fonts, 1080×1080 JPEG | Present; deterministic |
| Carousel | 5-slide cover/takeaways/CTA renderer | Present |
| Reel | `video.js` + `ffmpeg-static`, vertical assembly from slides | Present; limited composition model |
| Publishing | Meta Graph API for Facebook/Instagram; optional Threads/LinkedIn | Present |
| Media hosting | SFTP upload for public URLs required by Meta | Present |
| Analytics/learning | `insights.js`, history, `social_posts`, AI usage and agent tables | Partial; outcome loop is not proven end-to-end |
| Scheduling | hPanel cron and Laravel scheduler references | Present; runtime not verified |
| Queue | Laravel jobs migration/config exists; repository audit says no meaningful job classes/rows | Infrastructure exists, usage is unverified/likely minimal |
| Multi-tenancy | `clients` and client documents exist; social/content tables are not consistently client-scoped | Incomplete, P1 |
| Tests | Laravel feature tests and social runtime-audit tests | Present; social-autopilot automated coverage is reported as absent |
| CI/CD | `.github/workflows/` and deployment docs | Present; deployment execution not verified |

## Existing content-generation pipeline

1. **Topic/brief:** `social-autopilot/topics.js` and `strategy.js` select a topic and produce platform copy/points. A structured campaign brief, audience object, and approval contract are not evident in the Node pipeline.
2. **AI/prompting:** Laravel contains provider services and fallback tests. The social autopilot appears to consume generated topic data rather than exposing a versioned creative brief/prompt artifact.
3. **Assets:** Deterministic SVG/Sharp rendering creates branded images and carousels. There is no verified image/video generation provider or creative reference-analysis stage.
4. **Composition:** `render.js` lays out fixed templates; `video.js` converts slides into a vertical Reel using FFmpeg. There is no editable scene graph/timeline output.
5. **Review:** Dry-run and validation guards exist; human approval workflow for client creative is not verified in the social autopilot.
6. **Publishing:** `publish.js` uploads media and publishes to Facebook and Instagram, polling Instagram containers. Failures are caught with fallback behavior and dashboard mirroring.
7. **Analytics:** history, insights, social post records, agent events, and AI usage migrations exist. Attribution from creative variant → platform result → qualified lead/revenue is not proven from repository inspection.

## Creative quality assessment

This is a code-level assessment, not a visual score: no representative output was rendered in this audit because dependencies and external runtime credentials were not installed/configured in the audit workspace.

- **Strengths:** embedded fonts avoid host-dependent rendering; non-finite SVG checks reject broken output; carousel and Reel paths are explicit; platform-specific publishing and container polling are implemented; duplicate guards and fallback-to-single-image behavior exist.
- **Limitations:** templates are fixed and primarily square; Reel motion is assembled from slides rather than authored as a scene/timeline system; no verified dynamic brand system, reference analyzer, voice/audio pipeline, subtitle timing, or accessibility validation; hook and CTA quality are not measured by a reproducible rubric.
- **Recommended rubric for later sample testing:** hook clarity, first-2-second comprehension, visual hierarchy, legibility, brand adherence, pacing, audio-sync quality, CTA specificity, platform fit, accessibility, and factual/originality risk. Score each 1–5 with two independent reviewers and retain the source asset/configuration.

## Findings by priority

### P0 — no new P0 asserted from repository-only evidence

The repository contains prior security work and a `SECURITY.md`, but a fresh production security test was outside scope. Secrets must not be inferred from `.env.example` or documentation; verify deployed values separately.

### P1 — major gaps

1. **Client isolation is incomplete.** Existing architecture documentation explicitly notes that many tables lack `client_id`; social autopilot is for TechGeekStudio’s own channels and needs multi-tenancy. This is the prerequisite for safely serving clients.
2. **Creative data is not first-class.** The pipeline is topic → rendered files, without durable brief, brand memory, scene, variant, approval, or asset provenance contracts.
3. **Editable timeline output is missing.** Reels are generated as an FFmpeg composition from slides; changing one scene or timing requires rerendering the whole artifact.
4. **Runtime observability is uneven.** Existing audits describe silent cron/agent failures and recommend independent health monitoring. Production scheduling and alert delivery remain unverified here.
5. **Social-agent test coverage is insufficient.** Existing repository documentation reports no automated tests for `social-autopilot`; publishing, rendering, and fallback behavior need isolated tests and fixtures.

### P2 — important enhancements

1. **Brand Memory Engine:** approved tone, typography, colors, claims, forbidden language, CTA patterns, and accepted/rejected creative decisions per client.
2. **Creative Reference Analyzer:** extract structural techniques from uploaded references with provenance and similarity safeguards; never copy protected assets.
3. **Cost-aware rendering:** deterministic typography/logo/data layers by default; model/provider selection based on task, latency, quality, and measured cost.
4. **Outcome-linked experimentation:** persist hook/style/CTA variants and connect them to reach, retention, clicks, leads, and revenue where platform data permits.
5. **Provider abstraction:** preserve the existing fallback approach but formalize capability, quota, timeout, cost, and safety metadata for image/video/audio providers.

### P3 — future improvements

- Full multi-track timeline editor and non-destructive scene replacement.
- Advanced generative video, voice, music, and multilingual dubbing.
- Trend intelligence using authorized APIs and recorded evidence.
- Template marketplace and client self-service creative review.

## Reusable components

- `social-autopilot/render.js`: deterministic raster/SVG rendering and font embedding.
- `social-autopilot/video.js`: FFmpeg wrapper suitable for a later scene-based renderer.
- `social-autopilot/publish.js`: Meta container polling, carousel, Reel, and platform adapters.
- Laravel AI provider service and fallback tests.
- `agent_runs`, `agent_logs`, `agent_events`, `agent_memory`, `agent_outbox`, and `ai_usage` persistence foundations.
- Existing client, document, auth, audit-log, and dashboard foundations.

## Recommended target architecture

Keep Laravel + Next.js + the current low-volume scheduler. Add a creative domain model rather than a second agent fleet:

```text
Client/Brand → Brief → Creative Plan → Versioned Assets
             → Scene Graph/Timeline → Render Worker → Approval
             → Publish Adapter → Platform Metrics → Experiment Results
```

Run rendering and model inference as isolated workers or processes. Store provider/model, prompt version, input references, output hashes, cost estimate, and approval state for every generation. Extend existing social code instead of replacing it.

## Prioritized roadmap

1. **P1 / safety foundation:** map every creative/social/content table to client ownership; enforce authorization and add cross-client regression tests.
2. **P1 / creative contracts:** add brand profile, creative brief, asset, scene, render job, approval, and publish-variant records.
3. **P1 / reliability:** add social-autopilot unit/integration fixtures, independent agent health monitoring, idempotency, and actionable alerts.
4. **P2 / Brand Memory:** capture approved decisions and retrieve them in brief generation.
5. **P2 / cost-aware providers:** record every AI call and route by capability/cost/quality with explicit budgets.
6. **P2 / timeline:** represent Reels as editable scene graphs while retaining the current slide renderer as a deterministic backend.
7. **P2 / experiments:** test hooks/styles/CTAs and connect variants to measurable outcomes.
8. **P3 / reference and generative media:** add reference analysis, audio/voice, and selective generative video after governance is in place.

## Infrastructure and operating-cost estimate

Repository evidence supports the existing low-volume Hostinger/hPanel model, but cannot establish live capacity or pricing. A practical staged estimate is:

- **Current deterministic pipeline:** existing hosting plus API/network costs; likely low marginal cost, but actual spend is not verifiable without deployed telemetry.
- **Worker stage:** one isolated CPU render worker is sufficient for deterministic images and short slide-based Reels at low volume; GPU is not justified until generative video is selected.
- **Generative stage:** treat image/video/audio providers as variable per-output costs; enforce per-client and per-job budgets before enabling them.
- **Measurement requirement:** use the existing AI usage foundation or extend it so estimates become measured provider/model/token/media-duration costs.

## Migration impact and risk

The safest migration is additive: retain the current publishing adapters and deterministic renderer, introduce versioned creative records and client authorization, then route existing inputs through the new contracts. Avoid a broad agent rewrite, Redis/BullMQ adoption, or GPU infrastructure until workload evidence requires it.

## Audit limitations and blockers

- Only the GitHub repository snapshot was inspected; Hostinger and live cron state were unavailable.
- No production database, secrets, provider dashboards, or social analytics were accessed.
- No representative creative sample was generated in this workspace.
- Some findings rely on repository documents such as `AI_AGENCY_ARCHITECTURE.md` and `AGENT_WORKFORCE_AUDIT.md`; they should be revalidated against the deployed commit.

**Phase 1 complete. No implementation changes were made.**

