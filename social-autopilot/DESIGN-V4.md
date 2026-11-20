# Social design v4.5

The default renderer now shares one editorial system across square feed posts,
portrait carousels and native vertical Reel scenes. Charcoal, warm ivory and brand
green replace mixed template styles. Outlined Poppins text remains independent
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
The default is "studio-v4.5". Creative version receipts use the selected version.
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

## Illustrated creative update

Eight original vector scenes cover lead capture, search, ads, social content,
automation, analytics, websites and strategy. Icons follow the advice in each
step: enquiry inboxes, owners, replies, links, reporting and other actions.
Mint and amber accents complement the approved navy/ivory/blue system.

Cover headlines and illustrations have separate reserved regions. Carousel
steps pair the advice with a visual metaphor, and Reel text/art stay in the
central safe area. Layout regressions now reject text/illustration collisions.
The artwork contains no text-rendered emoji, remote images, stock dependencies
or model-generated numerical claims. It is symbolic editorial illustration,
not a screenshot, actual customer record or measured performance chart.

## Story and readability refinement

Covers select an illustration-led, process-led or comparison-led layout by topic.
An optional coverLayout of illustration, process or comparison overrides that
selection. Unknown values fall back to the topic default.

Teaching slides show one action, explanatory diagram and self-check each. They
omit the repeated supporting sentence and full checklist. The closing slide
uses a curated two-line topic heading, one CTA and a final recap. Checklist
text is 36–40px with 48px icons; footer and supporting text are larger. Arrows
appear only between process nodes, not checklist rows or comparisons.

creative-story.js supplies symbolic editorial examples using keyword recipes.
These are illustrative guidance, not evidence of actual product behavior.
Original points remain in topic snapshots/captions and the final recap; examples
still require editorial review for relevance, especially ambiguous wording.
Automated checks cover diagram-label containment, text/diagram separation,
three cover treatments, distinct lead hand-offs and the closing CTA.

## Approved green logo branding

The supplied JPG logo was cleaned with background removal and a darker Tech
word, then embedded as a transparent raster in brand-logo.js. It is a derived
rendition, not an original SVG master. On dark backgrounds only Tech is treated
white; the glasses and Geek/Studio use a brighter green for dark-surface contrast.
The green closing frame places the light logo on an ivory plate to avoid green
on green. The full lockup keeps its
aspect ratio and header clear space. Use an original vector master when available.
Primary text/CTA green is #007D35; charcoal is #17251F. All theme indices keep the
same green identity. Illustrations use coordinated sage, mint and amber details.

## Professional composition refinement

Adaptive title-to-description spacing reduces dead space for short hooks while
reserving room for long copy. Diagram nodes have consistent inset icon badges,
40px labels and subtle grounded shadows. The closing CTA receives a discrete
check icon and elevation. Full-width top trim replaces the heavy side rail;
larger progress segments make the five-frame sequence easier to follow.
Every dark/green slide now uses an ivory logo plate for consistent legibility
and original green recognition. Reel guidance describes playback, while carousel
guidance explicitly invites swiping. Existing publication behavior is unchanged.

## Buyer clarity and demonstration update (v4.5)

`service-campaigns.js` defines eight curated service groups with B2B and
consumer-business examples. `serviceTopic(key, audience)` produces explicit
service/industry labels, relevant problem hooks, service scope and a single
project-discussion CTA. The footer and captions point to the existing contact
route. Educational topics retain their save/checklist intent.

Run `FFMPEG_BIN=/usr/bin/ffmpeg node campaign-preview.js --service automation
--audience b2b --output campaign-preview --video` (on one line). The offline
path renders all 16 service covers, a carousel and an 11-frame process Reel.
Three nodes are progressively revealed for each teaching step; shorter Reel
copy works silently. Custom timing produces 22 seconds with a steady camera
and the existing ambient track. No TTS provider, paid account or external audio
is required. Narration has not been added or claimed.

`buildReel` accepts bounded per-scene durations and steady framing; existing
callers retain 8 seconds per scene / 40 seconds for five scenes. Invalid timing
or total duration above 90 seconds is rejected before encoding.

Service previews and progressive Reels are explicit draft paths. Automated
publishing configuration, live content generation and production are unchanged.
No claim of improved engagement or enquiries has been measured. Contact-page
existence is supported by repository/public-page evidence; no form was submitted
and end-to-end lead delivery was not verified. See CLIENT-PROOF.md for the
remaining requirement for genuine client case studies.
