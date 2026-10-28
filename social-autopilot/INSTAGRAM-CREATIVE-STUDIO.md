# Instagram creative upgrade

## What is implemented

- Native 1080×1920, 30fps H.264 Reels; validated runtime **30–60 seconds**.
- Native 1080×1350 carousels, not stretched square exports.
- Poppins outlined typography and TechGeekStudio indigo/navy/white styling.
- Animated content entrances, process connectors, comparison cards and scene-progress markers.
- A hook within three seconds, concrete examples, a useful payoff and one closing CTA.
- Editable JSON scenes: change copy, sequence and frame-rounded duration; rerender without a generative-video API.
- Exact text-fit, duration and narration-budget checks. Invalid briefs remain static posts in V2 rather than becoming padded slideshows.
- Caption, narration draft/SRT, source metadata and portable export manifest.
- Updated Google Trends RSS discovery with a request timeout and a 72-hour freshness filter; search interest is never labelled Instagram popularity.
- No new dependency or paid generation/rendering service. FFmpeg still consumes CPU/time/storage.

This is an opt-in integration, **not a deployment or automatic publishing authorization**. No new service, scheduled job or Meta credential is configured by this change.

## Render the supplied examples offline

From `social-autopilot`, with existing dependencies installed:

```sh
npm ci
npm run instagram:preview -- examples/instagram/ai-brief.json ./ai-preview
npm run instagram:preview -- examples/instagram/ad-angles.json ./ads-preview
```

The output directory must not exist; exports never overwrite an approved bundle. A failed render may leave partial previews, without a completed manifest. Use a fresh output directory after fixing the error. Set `FFMPEG_BIN` if using system FFmpeg instead of the existing `ffmpeg-static` package.

Use `--stills-only` for a fast layout review. Historical examples intentionally fail freshness checks after their verification window; `--allow-stale-preview` permits a labelled archival preview, **not a fresh-news claim**. Re-check a source before updating its verification date.

The MP4 is **silent**. Supplied narration/SRT is a timing draft, not speech transcription. Record an original/authorized voice, align captions to the actual recording, and use licensed audio if desired. Trending music is not automatically cleared for a business account or advertising.

## Connect to the existing agent

`INSTAGRAM_CREATIVE_V2=1` adds the storyboard schema to the existing AI request and uses the native renderer in `index.js`. No additional AI request is made, although the longer response may increase the provider's token cost. Existing API-model availability is unchanged and has not been verified against a live provider in this change.

```sh
INSTAGRAM_CREATIVE_V2=1 DRY_RUN=1 node index.js
```

This command may call the existing configured topic/blog provider but does not upload or publish. The standalone preview command above is entirely offline. V2 dry runs render a Reel too, so they take longer than the legacy dry run.

With V2 enabled, valid generated briefs receive the native Reel and carousel treatment. Missing/invalid briefs and provider failures retain the existing static-post fallback. `NO_REEL=1` exports only stills. With V2 unset, the legacy posting/rendering behavior remains unchanged. Enable live V2 only after reviewing previews and validating the existing publication configuration. Rendering must run in the scheduled worker, not a public web request.

Generated model source URLs are not evidence: automatic briefs are constrained to evergreen advice. Dated topics enter through reviewed JSON briefs with source URL, publication date and verification date. News is considered timely for 30 days and its verification expires after seven days. Freshness is **not** a popularity score. External editorial review remains necessary for factual accuracy; regex checks cannot prove every claim true.

## First content batch

| Topic / hook | Format | Purpose | Status |
| --- | --- | --- | --- |
| Your AI needs a better brief | 45s Reel + six-slide carousel | Useful saves; context → approved facts → approval boundary | Renderable example; timely industry context |
| Three colours. Same ad? | 30s Reel + six-slide carousel | Qualified follows; problem → demonstration → objection | Renderable example; timely industry context |
| A lead arrives while your team is busy | 45s timestamp-style Reel | Explain a response workflow, with visible handoff to a person | Next editorial brief; not rendered |
| Your form works. Can a customer finish it? | 30s screen-demo Reel | Shareable website usability check | Next evergreen brief; not rendered |
| What happens after someone taps your bio? | Six-slide carousel | Profile-to-enquiry clarity | Next evergreen brief; not rendered |

The timestamp format is an adaptation of a currently reported format, not a copied Reel, licensed song or fabricated behind-the-scenes event. Use an explicitly labelled demonstration if no genuine footage exists.

## Research checked 28 October 2026

1. Google Cloud, 8 Oct 2026: [Empowering SMBs to do more with Gemini](https://cloud.google.com/blog/topics/startups/how-to-grow-your-small-business-using-google-gemini/). Context for the AI brief; the checklist is our editorial recommendation, not a tested product guarantee.
2. Google Ads, 19 Oct 2026: [Build for Demand Gen: Creative Drives Results](https://business.google.com/us/accelerate/announcements/), listed in its official announcements. Context for creative variety; no performance uplift is asserted.
3. Later, updated 23 Oct 2026: [Weekly Reels trends](https://later.com/blog/instagram-reels-trends/). Secondary trend-discovery input, including timestamp-style formats. Not direct analytics for this account or proof a topic will perform in India. Do not copy the referenced music or creators' footage.

## Learning loop and release checks

Keep the existing confidence-gated history logic. For each approved publication, record topic/source, hook, format, duration and creative ID alongside available account insights. Compare 24-hour and seven-day results: watch time and completion when supplied, saves/reach, shares/reach, profile visits/reach, follows/reach and qualified enquiries. Never infer missing metrics as zero or attribute a sales increase to one post without evidence.

Test one meaningful variable at a time: two openings for the same lesson, not unrelated topics with different duration and CTAs. Do not declare a winner from one tiny sample. Account-level measurement and experiments need real published data; they are not demonstrated by local rendering tests.

Before publishing: check every scene at phone size, view UI overlays/crops in Instagram, verify facts and rights, review the full caption/CTA, confirm 30–60-second export, and check the actual voice/caption alignment. No promise of viral reach, followers or sales is made.
