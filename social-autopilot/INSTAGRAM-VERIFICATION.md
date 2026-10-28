# Local verification — 28 October 2026

## Passed

- `node --test --test-isolation=none --test-reporter=spec tests/*.test.js`: 29 tests, zero failures (Node 24).
- Existing static renderer, timeline, history and confidence-gating regression tests included.
- Mocked provider integration: V2 schema requested, valid script accepted, invalid script downgraded to static, nested fabricated client-result claim rejected, legacy prompt preserved.
- Mocked daily-run integration: valid native rendering, failed-render fallback and `NO_REEL` all respect the dry-run barrier; zero upload/target-resolution/publication calls.
- Fresh search-interest parser: item-only parsing, dates, future/stale exclusion, deduplication and malformed input handling.
- Actual FFmpeg exports: AI sample **45.000s / 1,350 frames**, ad sample **30.000s / 900 frames**; both H.264, 1080×1920, 30fps.
- Matching six-slide JPEG carousels: 1080×1350.
- Inspected the opening frame, teaching-slide layout and an extracted encoded-video frame.
- Silent previews include caption text, narration draft/SRT, editable timeline and provenance manifest.

## Not claimed / not exercised

- No live model-generation request, Meta upload/publication, production deployment, licensed music or recorded narration.
- No proof of follower growth, reach uplift or sales attribution; those require actual account measurements after approved publication.
- GitHub-hosted CI is not represented as passing by these local checks.
- Runtime checks accept an authored 60-second timeline; supplied rendered examples are 30 and 45 seconds, not 60.
- Optional V2 integration remains disabled unless `INSTAGRAM_CREATIVE_V2=1` is explicitly configured.
