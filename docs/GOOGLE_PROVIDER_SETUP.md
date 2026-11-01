# Google provider setup

Use the Google Cloud project shown in the console (`sanjay-ai-508604`). Do not
commit the downloaded JSON or paste a client secret into chat.

## 1. Enable APIs

In **APIs & Services → Library**, enable:

- Search Console API
- Google Analytics Data API
- PageSpeed Insights API

## 2. OAuth client

Create an OAuth consent screen for the company and an OAuth **Web application**
client. Add these production redirect URIs exactly:

```text
https://techgeekstudio.com/api/gsc/callback
https://techgeekstudio.com/api/dashboard/analytics/ga4/callback
```

Use the generated client ID and secret as `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET` in the protected production environment. The existing
dashboard OAuth flows exchange these values server-side and store refresh
tokens through the environment manager.

## 3. PageSpeed key

Create a separate API key, restrict it to **PageSpeed Insights API**, and add
the website/server restrictions appropriate for the production host. Store it
as `PAGESPEED_API_KEY`.

## 4. Authorization scopes

Authorize the Google account that owns the verified Search Console property and
GA4 property. The application requests read-only scopes; the callbacks are:

- Search Console: `GET /api/gsc/callback`
- GA4: `GET /api/dashboard/analytics/ga4/callback`

After the OAuth flow completes, run:

```bash
php artisan integrations:health --probe --strict
```

The command reports acceptance/rejection only and never prints credentials.
