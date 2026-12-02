# Instagram creative studio (offline)

Render an authored JSON brief to a 30–60 second silent Reel (1080×1920, 30fps), 4:5 carousel, caption, editable timeline, and timing draft for subtitles. The export uses TechGeekStudio’s current green palette, approved logo, and bundled Poppins outlines.

From `social-autopilot` with the existing dependencies installed:

```sh
npm run instagram:preview -- examples/instagram/ai-brief.json ./ai-preview --allow-stale-preview
npm run instagram:preview -- examples/instagram/ad-angles.json ./ads-preview --allow-stale-preview
```

The examples are archival. `--allow-stale-preview` permits rehearsal, not a current-news claim. Omit it when validating a new reviewed source. Use `--stills-only` for layout review or set `FFMPEG_BIN` to use an installed FFmpeg. The output path must not exist. A failed render can leave an incomplete directory without a manifest; retry in a new directory.

This command does not use publishing credentials, contact providers, or publish content. Scheduled publishing, AI topic generation, and trend collection are unchanged. Review source facts, crops, caption, and platform UI before any manual publication.
