# Activating Threads + LinkedIn

The code for both is **built and waiting** — each just needs an access token added
as a GitHub secret. Access tokens are secret credentials, so **you** generate and
paste them (I'm not able to). Everything below is the exact click path.

Your GitHub secrets page:
**https://github.com/Rayamit1010/techgeelstudio.com/settings/secrets/actions/new**

---

## 🧵 Threads  (fast — your Meta app is already configured)

Your app **TechGeekStudio Autopilot** already has the Threads use case,
`threads_content_publish`, and the redirect set up. To mint the token:

1. Open the Threads settings:
   `https://developers.facebook.com/apps/1972127376788888/use_cases/customize/settings/?use_case_enum=THREADS_API`
2. Scroll down to **"User Token Generator."**
3. Click **"Add or Remove Threads Testers"** → invite your Threads username
   **`techgeekstudio_india`**.
4. Open **Threads** signed in as `techgeekstudio_india` →
   **Settings → Account → Website permissions** (a.k.a. "Apps and websites") →
   **Invites** → **Accept** the "TechGeekStudio Autopilot" invite.
5. Back on the **User Token Generator** → pick `techgeekstudio_india` →
   **Generate token** → **copy** it (starts with `TH…`).
6. GitHub → **New secret**: name `THREADS_TOKEN`, value = the token.
   *(Optional variable `THREADS_USER_ID` — the code auto-resolves it if omitted.)*

✅ Threads joins the next daily run. Token lasts ~60 days (ask me to add auto-refresh).

---

## 💼 LinkedIn  (one-time developer app — ~15 min)

LinkedIn needs its own dev app + API access (Meta's doesn't carry over).

1. **Company Page** — if TechGeekStudio doesn't have one, create it:
   `https://www.linkedin.com/company/setup/new`
2. **Create a dev app** → `https://www.linkedin.com/developers/apps/new`
   - Associate it with your **TechGeekStudio Page**, agree to terms, create.
3. **Products tab** → request:
   - **Share on LinkedIn** (usually instant)
   - **Community Management API** (needed to post *as the Page*; may require a short review)
4. **Auth tab** → add redirect URL `https://techgeekstudio.com/` and note the
   Client ID / Client Secret.
5. **Generate a token** with scope **`w_organization_social`** (+ `r_organization_social`)
   using the app's **OAuth 2.0 token tools**, authorizing your Page.
6. **Find your Organization ID** (numeric) — visible in your Page admin URL, or via
   `GET https://api.linkedin.com/v2/organizationalEntityAcls?q=roleAssignee`.
7. GitHub secrets:
   - secret `LINKEDIN_TOKEN` = the access token
   - variable `LINKEDIN_ORG_ID` = your numeric org id

✅ LinkedIn joins the next daily run. Tokens expire ~60 days (refresh needed).

---

## Test after adding either
GitHub → **Actions → Daily Social Post → Run workflow** (leave **dry_run** unticked).
It posts to every network that has a token configured. The run summary shows a
✓/✗ per network.
