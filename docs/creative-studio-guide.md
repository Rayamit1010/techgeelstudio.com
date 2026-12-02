# Creative Studio 2.0 operations guide

## Architecture

The Next.js dashboard calls authenticated Laravel APIs. Laravel stores tenant-scoped campaigns, brand memory, editable timelines, quality reports, approvals, renders, metrics, and experiments. Approved work is dispatched to a queue; an isolated Node worker uses Sharp and FFmpeg to produce private artifacts. Publishing remains downstream of explicit approval. Metrics can then inform experiments without silently changing brand rules.

Heavy rendering must run on dedicated workers, not inside web requests or on the production web process.

## Services and responsibilities

- `BrandMemoryService`: versioned client identity, voice, audience, and visual rules.
- `CreativeTimelineService`: editable scenes with optimistic version checks.
- `CreativeQualityService`: deterministic quality scoring and mandatory gates.
- `CreativeExperimentService`: minimum-sample winner decisions.
- `RenderCreativeProject`: retryable, cancellation-aware render job.
- `social-autopilot/timeline-render.js`: normalized static, carousel, and video rendering.

## Provider policy

| Provider | Primary role | Default posture |
| --- | --- | --- |
| FFmpeg / Sharp | deterministic render and export | enabled where installed |
| OpenAI, Anthropic, Gemini, Groq, OpenRouter | copy, planning, and analysis | disabled until configured |
| Ollama | local language inference | disabled until configured |
| ComfyUI | local image/video workflows | disabled until configured |
| Piper | local speech synthesis | disabled until configured |
| faster-whisper | local transcription | disabled until configured |

No free credits are assumed. Review model, font, stock-media, and commercial-use licenses before enabling a provider.

## Configuration

```dotenv
CREATIVE_STUDIO_ENABLED=false
CREATIVE_NODE_BINARY=node
CREATIVE_MONTHLY_BUDGET_USD=0
CREATIVE_RENDER_TIMEOUT_SECONDS=420
QUEUE_CONNECTION=database
CREATIVE_RENDER_SCRIPT=/home/u604181275/social-autopilot/timeline-render.js
```

Keep the feature flag off until migrations, Node dependencies, FFmpeg, writable private storage, and a persistent queue worker are ready.

## Local development

1. Install backend and frontend dependencies using the repository instructions.
2. Install Social Autopilot dependencies and ensure `ffmpeg` is available on `PATH`.
3. Run migrations, set `CREATIVE_STUDIO_ENABLED=true`, and start Laravel's queue worker.
4. Open `/dashboard/creative` and create a campaign and project.

## Safe workflow

Create campaign → select brand profile → create or edit timeline → run quality checks → obtain approval → queue an idempotent render → review output → publish → import outcome metrics. A rejected or unapproved project cannot render. Updating a timeline increments its version and requires fresh QA and approval.

## Cost and quality controls

Prefer deterministic typography, transitions, resizing, and audio processing. Use generative media only for shots where it adds material value. Set a real monthly budget before enabling paid providers, retain provider usage attribution, and route sensitive client assets only to providers approved for that client.

## Testing

Run Laravel tests, the Next.js checks, and `npm test` plus `npm run health` in `social-autopilot`. Before release, verify one post, one carousel, and one short video end to end, including cancellation and failed-worker recovery.

## Deployment and rollback

Deploy migrations first with the feature disabled. Deploy application and worker code, validate health, then enable the feature. To stop new work immediately, disable `CREATIVE_STUDIO_ENABLED` and stop creative queue workers; stored projects and outputs remain intact. Database rollback should only be used after confirming no production creative data needs retention.

## Troubleshooting

- A 404 from creative APIs usually means the feature flag is disabled.
- A 422 render response means approval or mandatory QA is missing.
- A render stuck in `queued` indicates no queue worker is consuming jobs.
- A failed render records a bounded error message; check worker logs and FFmpeg/Node availability.
- Carousel manifests contain relative paths to persistent slide files beside the manifest.

## Roadmap

Next production increments are licensed asset ingestion, reference-technique analysis, richer storyboard editing, provider health and budget alerts, publishing adapters, and conversion-aware experiment recommendations.
