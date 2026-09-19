# Research outreach kit — earning the first ten editorial links

**Goal:** ten editorial referring domains in 90 days. Today: 6 external links,
none editorial (docs/growth-review-2026-09.md). This is the top constraint on every
ranking on the site, and the study is the first asset we have that anyone would
have a reason to cite.

**Rule before anything is sent:** every email in this kit needs the owner's
approval before it goes out (autonomy gate B). Nothing here is automated.

---

## 1. The asset

**[SEO Basics on India's Most-Visited Business Websites (2026 Study)](https://techgeekstudio.com/research/website-seo-basics-india-2026/)**

We ran the checks from our free website audit against the homepages of the
top 1,000 commercial `.in` domains in the Tranco ranking (list N2P2W). 760
returned a page we could check.

Findings worth quoting:

| Finding | Figure |
|---|---|
| Passed all five basics (title, meta description, one H1, viewport, canonical) | **34.9%** |
| No meta description at all | **28.7%** |
| Not exactly one H1 in the HTML (35.3% none, 14.2% several) | **49.5%** |
| Title between 30 and 60 characters | **35.3%** |
| Using structured data (JSON-LD) | **50.1%** |
| Median audit score | **82 / 100** |
| Refused automated requests | **72 sites** |

Why it stands up to scrutiny: the sample is public and reproducible, the method
and every exclusion are published, the limits are stated (homepages only, raw
HTML before JavaScript, one fetch from one location), no individual site is
named, and the aggregate data is downloadable under CC BY 4.0.

---

## 2. Who to approach, in order

Work down this list. The first group is the easiest to reach and the most
likely to link; the last is the highest value and the slowest.

1. **SEO and marketing newsletters.** Curators are actively hunting for
   original data and reply to the newsletter's own reply-to address. Find the
   reply address on a recent issue — don't guess at an inbox.
2. **Practitioner communities** — subreddit threads on SEO and Indian startups,
   Indie Hackers, relevant Slack and Discord groups. Post the finding itself,
   not the link, and put the link in a comment if people ask for the method.
   Communities punish drive-by promotion, and rightly.
3. **Indian startup and SMB publications.** Pitch the angle, not the study:
   "most of India's biggest sites fail the basics" is a story; "we did a study"
   is not.
4. **Journalist request services** — Featured, Qwoted, SourceBottle. The
   accounts and the response process are in `directory-and-pr-kit.md`; this
   study gives us something concrete to answer with.
5. **Tool and platform blogs** that publish guest data pieces (hosting,
   analytics, CMS vendors). Offer the dataset, not an article about us.

Find the contact on the publication's own masthead or newsletter footer. Never
buy a list, never pay for a link, and never place one on a site that sells them
— those links are worth less than nothing.

---

## 3. Pitch templates

Keep them under 150 words. One ask. No attachments.

### A. Newsletter curator

> Subject: 35% of India's top .in sites miss basic SEO tags — data you can use
>
> Hi [name],
>
> I ran our website-audit checks over the homepages of the top 1,000 commercial
> .in domains (Tranco list N2P2W) — 760 responded. Only 34.9% passed all five
> on-page basics, 28.7% have no meta description, and half don't have exactly
> one H1.
>
> Method, exclusions and the aggregate data (CC BY 4.0) are on the page, and no
> individual site is named:
> https://techgeekstudio.com/research/website-seo-basics-india-2026/
>
> If it's useful for [newsletter], take any of the figures. Happy to pull a
> different cut of the data — by rank band, or by check — if that suits better.
>
> — Amit Ray, Founder & CEO, TechGeekStudio (we're a Delhi agency; the study is free to use
> either way)

### B. Journalist, story angle first

> Subject: India's biggest websites fail the basics — 760-site dataset
>
> Hi [name],
>
> You've written about [specific piece]. I have data that might fit: of the 760
> most-visited commercial Indian websites we could check, only about a third get
> the fundamentals of on-page SEO right, and 72 refused automated requests
> entirely.
>
> Full method and the aggregate file are public, nothing is behind a form, and
> I'm happy to be quoted or to hand over the data for your own analysis:
> https://techgeekstudio.com/research/website-seo-basics-india-2026/
>
> — Amit Ray, Founder & CEO, TechGeekStudio

### C. Community post (no link in the post body)

> **Title:** I audited the homepages of India's 1,000 most-visited .in sites.
> Only a third pass the basics.
>
> Post the table of findings, the method in three lines, and the limits. Answer
> questions. If someone asks for the data, link it in a comment.

### D. Guest piece or podcast

> Offer: a short piece built on the data — "what the biggest sites in India get
> wrong, and what it means for a small business site" — with one contextual link
> to the study as the source. No brand pitch, no author bio stuffed with
> keywords.

---

## 4. Rules that keep this legitimate

- One link per piece, to the study, in the source context.
- Disclose that we're an agency in every first email. It costs nothing and
  prevents the awkward second email.
- Never claim coverage we don't have, never fabricate a quote or a figure.
- If a publication wants an exclusive first look, give it and hold the others
  for a week.
- Log every send; do not follow up more than once, after seven days.

---

## 5. Tracking

| Date | Target | Person | Angle | Sent | Reply | Link live |
|---|---|---|---|---|---|---|
| | | | | | | |

**Definition of done for the quarter:** ten distinct referring domains that
chose to link, from the Links report in Search Console. Directory profiles
(kit in `directory-and-pr-kit.md`) are worth doing but do not count towards
this ten — they are listings, not editorial links.

## 6. What to do when the study gets stale

The pipeline is reusable: `php artisan research:website-audit <domains.txt>
--out=results.json`, then `scratchpad analyse.py`. Re-run it in March 2027 for a
year-on-year comparison, which is a second story rather than a repeat of the
first. Stored runs from the public audit tool (`website_audit_runs`) will also
support a study on the sites people actually ask us to check.
