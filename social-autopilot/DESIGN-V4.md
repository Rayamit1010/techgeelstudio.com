# Social design v4

The default renderer now shares one editorial system across square feed posts,
portrait carousels and native vertical Reel scenes. Navy, warm ivory and brand
blue replace mixed template styles. Outlined Poppins text remains independent
of server-installed fonts.

- Feed cover: 1080 x 1080.
- Five carousel slides: 1080 x 1350, cover / three steps / CTA.
- Five Reel scenes: 1080 x 1920. Text stays within x=96..888 and
  y=220..1600, leaving room for common top/bottom/right app controls.
  Actual platform overlays and grid crops still require account preview.
- Existing video encoding remains a 40-second, five-scene slow-zoom Reel with
  its existing original ambient audio. This change adds no narration or music.
- Existing outlined fonts, glyph sanitation, publication locks, outcome journals,
  provider configuration and content quality gates remain in use.

## Compatibility

Set a topic's designVersion to "editorial-v3" for the previous editorial
cover/square carousel/vertical scenes, or "legacy" for the earlier light layout.
The default is "studio-v4". Creative version receipts use the selected version.
Saved posts and successful platform IDs are not republished.

Long words are split to fit their text boxes; oversized copy is reduced and,
when still too long, ellipsised. Full editorial copy remains in captions/topic
snapshots. Structural rendering checks are not editorial fact checks.

## Offline review

Run npm ci, then npm run preview -- --date 2026-11-19 --output preview-v4.
Add --video for the existing Reel encode. This path does not call content
providers, upload media, write publishing history or publish.

npm test includes image dimensions, real video encoding, existing dry-run
non-publication checks and deterministic layout checks across every built-in
calendar/evergreen fallback plus extreme long-copy cases. Layout checks assert
horizontal bounds, descender space, non-overlapping text boxes and Reel-safe
text placement. Local verification used Node 24 and system FFmpeg. Hosted CI
uses the repository's lockfile dependencies and Node 20.

Design previews are illustrative lead-generation advice, not client results.
No engagement, reach or lead improvement is claimed from changing the artwork.
