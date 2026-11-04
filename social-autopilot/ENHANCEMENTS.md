# Multi-platform editorial upgrade

This change prepares source code for review. It does not enable new accounts,
publish a test post, change hosting settings, or migrate existing social content.

## What changes

- The daily publisher supports Facebook, Instagram, LinkedIn, Threads, X text
  posts and YouTube video uploads. X and YouTube require explicit opt-in.
- Meta/hosting failures cannot block independently configured LinkedIn or
  YouTube uploads. LinkedIn always receives an existing local cover image,
  including on carousel days.
- Every platform receives separate captions and outcomes. Successful platform
  IDs survive a partial failure. A persisted in-flight or unknown outcome blocks
  an automatic repeat until a person reconciles the platform result.
- Unreadable, empty or inaccessible history stops publishing. Only a genuinely
  absent journal initializes as empty. Local and SFTP writes replace the journal
  atomically; an unsupported SFTP atomic rename stops the run safely.
- Cron and the recovery workflow acquire the same `.publisher-lock` directory
  in the configured social storage directory before reading history. Overlapping
  publishers cannot send another post. A crashed run leaves the lock for manual
  reconciliation; the agent never assumes that an old lock has expired.
- Meta analytics distinguish available, partial and unavailable measurements.
  Missing counts remain null and incomplete responses have no engagement score.
  Incomplete and failed legacy measurements are excluded from strategy learning
  and retried on a later publishing run. LinkedIn, Threads, X and YouTube metrics
  are not collected by this integration and must be reported as missing data.
- Recent Google Trends RSS headlines are filtered for date and business
  relevance. Optional additional public RSS feeds can be configured. Outages
  are recorded as missing data, not invented trends. Headlines provide research
  context; they do not establish the truth of every claim or actual search volume.
- The editorial calendar looks 14 days ahead in Asia/Kolkata. Dates within seven
  days can inform preparation posts. Calendar fallback headlines already used
  recently are skipped. Movable holidays are stored with an explicit year;
  they are never copied to the following year.
- Content checks reject generic takeaways, duplicate steps, unsupported
  percentage claims, guarantees and selected marketing clichés. The AI prompt
  also prohibits invented client results. These checks supplement human review;
  they are not a general fact-checking service.
- The cover uses stronger headline contrast, generous spacing and three
  practical steps. Five native vertical scenes now encode a 40-second video
  with background audio. This change does not add voice narration.
- Tracking links retain the platform and posting date. Blog promotions continue
  to link to the actual article. Instagram still needs a separately maintained
  profile link; the agent does not modify the bio.
- Dashboard copy generation adds YouTube Shorts and Threads, removes the stale
  May 2026 prompt, and labels unsourced AI suggestions as topic ideas. Dashboard
  scheduling remains a manual queue; it is not connected to the daily uploader.

## Offline design and content review

```sh
cd social-autopilot
npm ci
npm test
npm run preview -- --date 2026-11-04 --output /tmp/tgs-social-preview --video
```

The preview command renders a cover, five carousel slides, five vertical scenes,
optional MP4, and platform captions. It makes no provider or publishing requests.
The example date produces preparation for Diwali on November 8, 2026.

![Offline sample: Diwali preparation](examples/diwali-preparation.jpg)

## Account configuration after deployment

Keep credentials in the existing server environment file or GitHub secrets,
never in source or a public content file. For standalone non-Meta operation,
configure a writable LOCAL_SOCIAL_DIR for the posting journal.

| Platform | Required configuration | Notes |
|---|---|---|
| Facebook / Instagram | Existing FB_TOKEN and hosting configuration | Existing integrations remain supported. |
| LinkedIn | LINKEDIN_TOKEN, LINKEDIN_ORG_ID | Organization posting permission and valid token required. |
| Threads | THREADS_TOKEN; optional THREADS_USER_ID | Existing optional adapter. |
| X | X_ENABLED=1, X_USER_ACCESS_TOKEN | User-context write token required; this adapter posts text and links, not media. |
| YouTube | YOUTUBE_ENABLED=1; YOUTUBE_ACCESS_TOKEN **or** YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN | OAuth upload permission required. Refresh credentials support unattended operation. |

GitHub uses SOCIAL_X_ENABLED and SOCIAL_YOUTUBE_ENABLED repository variables to
set the enable flags; both are off unless set to 1. YOUTUBE_PRIVACY defaults to
private and accepts private, unlisted or public. Upload availability and public
visibility depend on the provider project, account permissions and review status.
No paid plan, app permission or provider audit is provisioned by this change.

Optional SOCIAL_TREND_FEEDS is a comma-separated list of public HTTPS RSS feeds.
SOCIAL_EVENTS_FILE can select an operator-maintained JSON calendar in the same
shape as editorial-calendar.json. Keep dated entries current using official
regional sources; the bundled calendar focuses on India and selected UN days.

## Before activating new platforms

1. Run tests and offline previews using the deployed dependency versions.
2. Back up history.json, drain any active publisher and deploy both the server
   copy and recovery workflow code before resuming their triggers. Verify
   npm run health. LOCAL_SOCIAL_DIR on the server and REMOTE_SOCIAL_DIR over
   SFTP must refer to the same physical directory; an independent journal or
   old publisher that does not acquire this lock cannot coordinate with it.
3. Check current OAuth permissions and account ownership. Configure only the
   platforms intended for the rollout. A legacy record without a content
   snapshot defers additional platforms to the next posting day.
4. Review the generated text, images and video. Authorize any real test upload
   separately; no test publication was performed during this implementation.
5. Check provider-returned IDs, actual platform visibility, history entries and
   dashboard mirrors. Upload success alone does not confirm public visibility.

If an outcome is publishing/unknown, first inspect that account and reconcile
the external ID in the journal. Do not clear the hold and rerun blindly.
For a leftover `.publisher-lock`, first confirm that neither cron nor a recovery
job is still running and reconcile any in-flight platform outcomes. Only then
remove the orphaned lock manually. Do not remove a lock held by an active job.

## Approved deployment and demo

`Deploy Social Runner` stages and verifies source hashes, installs the locked
dependencies, checks runtime health, holds the shared publishing lock and keeps
the previous runner outside the web root. Failed live health restores that
runner. It never changes social credentials, website files or database records.
The workflow is manually runnable. Its initial exact release commit also runs
the demo authorized on November 4; unrelated subsequent commits do not publish
a demo automatically.

`demo.js` requires an explicit approval flag, fixed date and unique demo ID.
Its labelled text uses a private journal in `~/.tgs-social-demos`, independent
media filenames and the normal shared publisher lock. It does not overwrite
the normal daily journal or dashboard campaign. Successful/uncertain platform
outcomes survive retries, including when a different platform failed. Receipts
contain IDs, returned Meta permalinks, other platform links and failures.
The workflow leaves the posts in place for the owner to delete; it never deletes
them automatically. New adapters remain opt-in and no account is auto-connected.

## Sources and verification limits

- Indian 2026 holiday dates: https://www.indiapost.gov.in/holidays-list
- Creativity and Innovation Day: https://www.un.org/en/observances/creativity-and-innovation-day
- MSME Day: https://www.un.org/en/observances/micro-small-medium-businesses-day
- World Youth Skills Day: https://www.un.org/en/observances/world-youth-skills-day
- World Environment Day: https://www.un.org/en/observances/environment-day
- YouTube upload protocol: https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol
- X create-post API: https://github.com/xdevplatform/docs/blob/main/x-api/posts/manage-tweets/introduction.mdx

Local tests use mocked provider responses and perform real JPEG/MP4 rendering.
Storage tests use temporary local directories and an SFTP test double, including
permission errors, atomic replacement failure and shared lock ownership. They
do not establish that the live Hostinger SFTP server supports atomic rename.
They do not verify OAuth grants, current quotas, live uploads, account visibility
or lead conversions. Backend PHP checks and the complete frontend build must
also pass hosted CI before deployment.
