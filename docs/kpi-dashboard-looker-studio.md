# KPI Dashboard in Looker Studio

Week 5 of the September 2026 growth plan. One free dashboard that answers the question the business actually needs answered: **which channels bring leads, qualified leads, meetings and revenue**, next to the website traffic that produced them.

It combines three free sources:

| Source | What it shows | How it connects |
|---|---|---|
| Google Analytics 4 (`G-2EWTKRB03K`) | Sessions, traffic sources, landing pages, lead events | Looker Studio's built-in GA4 connector |
| Lead KPI export (this site's backend) | Leads, qualified leads, meetings, proposals, won deals and revenue by channel and day | Google Sheets `IMPORTDATA`, then the Sheets connector |
| Google Search Console | Search queries, impressions, clicks, average position | Looker Studio's built-in Search Console connector |

Ad spend comes later: add the Google Ads connector (free) once campaigns run, and Meta Ads through a Google Sheet export.

## 1. Turn on the lead export (done 2026-09-14)

The endpoint is `https://techgeekstudio.com/api/reports/kpi.csv`. It returns **aggregate counts only** — no names, emails, phone numbers or messages — and stays switched off (404) until a token is set.

1. Generate a long random token, for example with a password manager (32+ characters, letters and numbers).
2. Add it to **both** `api/.env` and `api/.env.production` on the server:
   `KPI_EXPORT_TOKEN=your-long-random-token`
   (Production reads `.env.production` first; a key missing there falls back to `.env`.)
3. Run `php artisan config:cache` in the `api` folder.
4. Check it: open `https://techgeekstudio.com/api/reports/kpi.csv?token=your-long-random-token` — you should see a CSV header row.

Treat the token like a password. If it leaks, change it in both files and re-run `config:cache`.

**Columns**

| Column | Meaning |
|---|---|
| `date` | Day the leads arrived (India time) |
| `channel` | `google_ads`, `meta_ads`, `linkedin_ads`, `organic_search`, `ai_search`, `social`, `email`, `whatsapp`, `directory`, `referral`, `direct`, `unknown`… |
| `leads` | Leads that arrived that day from that channel |
| `qualified_leads` | Of those, how many are now qualified or further along |
| `meetings` | …how many reached meeting booked or further |
| `proposals` | …how many reached proposal sent or further |
| `won`, `lost` | …how many were won or lost |
| `revenue_won_inr` | Deal value of the won leads |
| `avg_lead_score` | Average lead score (0–100) |

Rows are cohorts: a lead stays on the day it arrived and its stage columns update as your team moves it through the pipeline in the dashboard. Optional `&days=90` limits the range (default 365, max 730).

## 2. Mark GA4 key events (one-time, 5 minutes)

In GA4 → Admin → Events, mark these as **key events** (they are already sent by the site):

- `generate_lead` — any lead form submitted (the main conversion)
- `book_call` — booking link clicked
- `audit_request` and `quote_request` — service-specific forms
- `whatsapp_click`, `phone_click`, `email_click` — contact clicks
- `ai_qualified_lead` — the website assistant qualified a lead

Leave `form_submit` as a normal event, since it duplicates `generate_lead`.

## 3. Bring the export into Google Sheets

Already created: **TechGeekStudio KPI feed** (`https://docs.google.com/spreadsheets/d/1XEJybctVz6IN2MRub-SWaIv3s96qGd6ZfxQkkIHnOXg/edit`).

- Tab **KPI**, cell `A1`, holds fixed headers plus the import, so Looker Studio can read the fields even before data arrives:
  `={{"date","channel","leads","qualified_leads","meetings","proposals","won","lost","revenue_won_inr","avg_lead_score"};IFERROR(IMPORTDATA("https://techgeekstudio.com/api/reports/kpi.csv?header=0&token="&Settings!B2),{"","","","","","","","","",""})}`
- Tab **Settings**, cell `B2`: paste the token there. It is stored on the owner's PC in `B:\Techgeekstudio\.deploy-key\kpi-export-token.txt` (gitignored).
- Then click **Allow access** on the yellow bar so the formula may fetch from techgeekstudio.com.

Google Sheets refreshes `IMPORTDATA` about once an hour. Keep the Sheet private; anyone who can open it can read the token.

## 4. Build the dashboard

Created 2026-09-14: **TechGeekStudio Growth Dashboard** — https://lookerstudio.google.com/reporting/8d41e128-5d57-485f-b445-e91a39c223b7 . Page 1 (GA4 traffic and key events) is built. Remaining: after pasting the token, open Resource → Manage added data sources → TechGeekStudio KPI feed → Edit → Refresh fields, then add the leads page below; add Search Console once this Google account has access to `sc-domain:techgeekstudio.com`.


Create a Looker Studio report and add three data sources: the Sheet, GA4 property `G-2EWTKRB03K`, and Search Console for `sc-domain:techgeekstudio.com`.

In the Sheet data source, set `date` to type **Date (YYYY-MM-DD)** and the count columns to **Number**. Add these calculated fields:

| Field | Formula |
|---|---|
| Qualified rate | `SUM(qualified_leads) / SUM(leads)` |
| Meeting rate | `SUM(meetings) / SUM(qualified_leads)` |
| Win rate | `SUM(won) / SUM(qualified_leads)` |
| Revenue per lead | `SUM(revenue_won_inr) / SUM(leads)` |

**Page 1 — Overview** (date range control at the top, default last 30 days)

- Scorecards with comparison to the previous period: Leads, Qualified leads, Meetings, Won, Revenue won (Sheet); Sessions and `generate_lead` key events (GA4).
- Time series: Leads and Qualified leads by week.
- Bar chart: Leads and Qualified leads by `channel`.
- Table: `channel` with Leads, Qualified rate, Meetings, Won, Revenue won — sorted by Revenue won.

**Page 2 — Website**

- GA4 table: Session source / medium with Sessions and `generate_lead` count.
- GA4 table: Landing page with Sessions and `generate_lead` count, to see which pages bring enquiries.
- GA4 bar: Device category with conversion rate.

**Page 3 — Search**

- Search Console time series: Clicks and Impressions.
- Table: Query with Clicks, Impressions, CTR, Average position.
- Table: Landing page with Clicks and Average position.

## 5. Reading it each month

1. **Which channel produced qualified leads, not just leads?** Sort the channel table by Qualified rate.
2. **Where do leads stall?** Compare Qualified → Meetings → Won. A low meeting rate usually means slow follow-up.
3. **Which pages bring enquiries?** Page 2's landing page table. Improve pages with traffic and no leads.
4. **Is search improving?** Page 3 clicks and average position for service pages, month over month.

The week 13 review uses this dashboard for the report on leads, qualified leads, meetings, proposals, customers and revenue by channel.
