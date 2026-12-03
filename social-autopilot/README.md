# Social Autopilot

The proposed multi-platform editorial upgrade, activation settings and offline
preview workflow are documented in [ENHANCEMENTS.md](ENHANCEMENTS.md).


Every day at **11:00 AM IST** the social autopilot runs from Hostinger cron,
with the GitHub Action as a guarded recovery fallback:

1. Picks a **trending digital-marketing topic** (AI-generated, grounded in real
   Google-Trends-India signals; falls back to a curated bank if the AI key is absent).
2. Renders an on-brand **1080×1080 carousel** plus a native **1080×1920 Reel**
   (`sharp` + SVG — no browser). Reels use a hook scene, three value beats,
   and a CTA scene instead of padding square cards into a vertical canvas.
3. Uploads it to `techgeekstudio.com/social/` via SFTP (so it's a public URL).
4. Publishes to the **Facebook Page** and the **linked Instagram Business account**
   via the Graph API.

No browser automation, no file pickers, no bot-defense walls — the supported, repeatable path.

---

## One-time setup (only you can do the credential parts)

### 1. A long-lived Facebook token
The API needs a token I can't generate (it requires a Facebook login).
For a *permanent* automation, use a **System User token** (never expires):

- Meta **Business Settings → Users → System Users → Add** → make it Admin
- **Add Assets** → assign your Page (`Techgeekstudio.com`) with full control
- **Generate new token** → select your app → permissions:
  `pages_show_list`, `pages_manage_posts`, `pages_read_engagement`,
  `instagram_basic`, `instagram_content_publish`, `business_management`
- Copy the token.

*(For a quick test instead, a short-lived token from
[Graph API Explorer](https://developers.facebook.com/tools/explorer) works too.)*

### 2. Link Instagram to the Page (required for IG posting)
The Instagram account must be a **Business/Creator** account and **connected to the
Facebook Page** (Meta Business Suite → Settings → Instagram accounts → Connect).
Without this, Facebook still posts and Instagram is skipped automatically.

### 3. Add GitHub repository secrets
Repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
|---|---|
| `FB_TOKEN` | the token from step 1 |
| `SFTP_HOST` | same host the site deploys with (Hostinger SSH host) |
| `SFTP_PORT` | `65002` |
| `SFTP_USER` | same SFTP username as the deploy |
| `SFTP_PASS` | same SFTP password as the deploy |
| `OPENROUTER_API_KEY` | *(optional)* enables AI topic generation |

Optional **Variables** (not secrets): `FB_PAGE_NAME` (default `techgeekstudio`),
`REMOTE_SOCIAL_DIR` (default `/home/u604181275/domains/techgeekstudio.com/public_html/social`),
`OPENROUTER_MODEL` (default `openai/gpt-4o-mini`).

For an original or licensed Reel soundtrack, set `REEL_AUDIO_PATH` to a local
audio file available to the Hostinger cron. If it is unset, the encoder adds a
quiet, original synthesized ambient pulse as the sound bed, avoiding copyright
risk while keeping the Reel audio-enabled.

---

## Test it before trusting it
- **Actions → Daily Social Post → Run workflow** → tick **dry_run** → Run.
  It renders + resolves the Page/IG but does **not** post. Check the logs.
- Then run again with dry_run **off** to publish one real post.
- Or Facebook-only: tick **skip_instagram**.

## Run locally
```bash
cd social-autopilot
npm install
node topics.js                 # preview today's topic + caption
node render.js "SEO" "Headline" "Subtext" out.png   # preview a creative
DRY_RUN=1 FB_TOKEN=… node index.js                  # full dry run
```

## Change the time
Change the Hostinger hPanel cron and the fallback schedule in
[`.github/workflows/daily-social.yml`](../.github/workflows/daily-social.yml)
together. The fallback uses `30 5 * * *` (05:30 UTC = 11:00 IST); GitHub cron
is always UTC. `postedToday()` prevents the two triggers from double-posting.

## Add Threads (optional — reuses the whole pipeline)
Threads has its own API host + token (`graph.threads.net`; scopes `threads_basic`,
`threads_content_publish`). The code is already wired and **env-gated** — it does
nothing until you provide a token. To turn it on:

1. In the Meta app (which already has the "Access the Threads API" use case),
   generate a **Threads access token** for the connected Threads account.
2. Add GitHub secret `THREADS_TOKEN` (and optionally variable `THREADS_USER_ID`;
   if omitted it's resolved from the token via `/me`).

That's it — the next daily run also posts to Threads. Cap is 500 chars (auto-trimmed).
Set `SKIP_THREADS=1` to opt out of a single run.

## Add LinkedIn (optional — best B2B channel)
Posts to a LinkedIn **Company Page**. Unlike the others, LinkedIn uploads the
image *bytes* (init upload → PUT → create post) and posts as an org URN.

1. Create a LinkedIn developer app, request the **Community Management API** /
   `w_organization_social`, and get an access token authorized for your Page.
2. Add GitHub secret `LINKEDIN_TOKEN` and variable `LINKEDIN_ORG_ID` (numeric org id).
   Optional `LINKEDIN_VERSION` (defaults to a recent `YYYYMM`).

Env-gated like the rest — inert until both are set. `SKIP_LINKEDIN=1` to opt out.
Note: LinkedIn tokens expire ~60 days (refresh needed); this is untested until a
token exists, so do one manual `workflow_dispatch` run to confirm on activation.

## Files
- `topics.js` — trending-topic selection (Trends RSS + AI + fallback bank)
- `render.js` — pro creative generator (embedded Poppins in `fonts/`, JPEG out)
- `video.js` — native 9:16 Reel encoder with optional audio and mobile-safe H.264/AAC output
- `publish.js` — Facebook + Instagram Graph API + image hosting
- `upload_image.py` — SFTP upload via paramiko (Node's ssh2 client hangs on
  Hostinger's SSH; the CI workflow `pip install`s paramiko automatically)
- `index.js` — daily orchestrator


### Diagnose Meta without publishing

In **Actions → Daily Social Post (multi-platform) → Run workflow**, enable
**Check Meta connection only** (`check_meta`). This performs only Meta account
GETs, without rendering, uploading, posting, or touching shared history, even if
the preview checkbox is off. A successful account lookup does not prove write
permission. Manual runs otherwise default to a creative preview; uncheck
`dry_run` only for explicitly intended live publishing.

If available, set the verified numeric Facebook Page ID in the repository
variable `FB_PAGE_ID` and in the Hostinger runner environment. Otherwise the
resolver requires a unique match against `FB_PAGE_NAME` (case and spacing
ignored), never a single unrelated Page. For token and permission failures,
verify the existing Meta credential and Page/app asset assignment. For the
Instagram-only failure, verify the Page’s linked professional Instagram account.
Enter any replacement token directly into the authorized secret store, not in
chat, workflow inputs, or repository files. Deploy Social Runner is a separate
release; a GitHub workflow change does not by itself update Hostinger cron.
