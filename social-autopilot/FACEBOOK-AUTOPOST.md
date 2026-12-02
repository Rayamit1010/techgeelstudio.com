# Facebook publishing in the existing social agent

## Confirmed before this change

`configuredPlatforms()` already includes Facebook whenever `FB_TOKEN` is present.
The daily workflow passes that same token to the Facebook and Instagram adapters.
The Hostinger cron is the preferred 11:00 IST trigger; GitHub's daily schedule is
the fallback. Facebook already publishes images and multi-photo posts. Instagram
already publishes images, carousels and reels. The Facebook adapter had no video
path, so an Instagram reel did not produce a Facebook reel.

The 19 November 2026 fallback run 44545768666 exited with “Already completed or
explicitly skipped every configured platform.” Its green status is a duplicate
guard receipt, not evidence of a new upload. A Page post marked “Published by
TechGeekStudio Autopilot” was visible during the 20 November account inspection.

## Change

With `FACEBOOK_REELS_ENABLED=1`, the same generated and hosted MP4 is eligible for
Facebook Reels as well as Instagram. Facebook-only operation also renders video.
Images/carousels remain the fallback if rendering or hosting fails BEFORE a
Facebook reel request. A failed or unconfirmed Facebook reel request never causes
an extra fallback photo. Instagram continues independently when Facebook fails.

The uploader follows Meta's Page Reels start/upload/finish/status flow. It validates
the upload destination before sending a Page token, persists `facebookReelId`
before upload, and requires an explicit published status before assigning `fbId`.
Write requests do not retry automatically. Existing per-platform outcomes and
publisher locks prevent successful platforms from being sent again. An unknown
result requires reconciliation using the saved video ID.

## Release and verification

The approved rollout enables this feature by default in both scheduled entry
points: the Hostinger shell runner and GitHub daily workflow. The bare Node API
still requires `FACEBOOK_REELS_ENABLED=1`. Explicit `FACEBOOK_REELS_ENABLED=0` in
the private Hostinger environment or GitHub variable
`SOCIAL_FACEBOOK_REELS_ENABLED=0` retains the photo path. Deployment does not edit
private environment files. Merge triggers the existing staged runner deployment
because this rollout also updates its workflow; the demo option stays OFF.
Verify the effective host and fallback flags agree. Keep Instagram native
automatic Facebook sharing off for this agent's content to avoid a second path.

Before enabling, verify Page target identity and existing token permissions using
the deployed runtime. No new browser login is needed for this token-based agent.
Do not paste or log credentials. Preserve existing publishing history and do not
clear today's receipts to force a replay. Check the next authorized reel's
`facebookReelId`, confirmed `fbId`, `igId` and both public URLs. Never treat missing
metrics or an upload acknowledgement as proof of publication.

Local tests use mocked provider responses. Live Page permissions, processing and
public reel publication remain unverified until a provider-backed run. This patch
does not mirror arbitrary Instagram posts made outside the agent.

Rollback: set both reel feature flags to 0; the existing Facebook photo path stays
available. Reconcile any unknown/in-progress video before retrying or clearing a
hold. Do not delete existing public posts automatically.

Provider flow references:
- https://www.postman.com/meta/facebook/request/rgkn91u/1-create-reel
- https://www.postman.com/meta/facebook/request/cfr4gjf/2-b-upload-hosted-reel
- https://www.postman.com/meta/facebook/request/juhnm3q/4-publish-reel
