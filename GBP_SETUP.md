# Google Business Profile — ready-to-paste setup

Start at **https://business.google.com/create** while signed in as `rayamit1010@gmail.com`.

Every value below is taken from what is already live on the site (the LocalBusiness schema on the homepage, the contact page and the footer). **Do not improvise different wording** — Google cross-checks your listing against your website, and NAP that disagrees with the site is the classic reason a listing ranks badly or gets suspended.

---

## 1. Business name

```
TechGeekStudio
```

Exactly that. No keywords appended — "TechGeekStudio Digital Marketing Agency Delhi" is a guidelines violation and a common suspension trigger.

## 2. Category

**Primary:**
```
Internet marketing service
```

**Secondary** (add all — they cost nothing and widen the queries you can appear for):
```
Website designer
Advertising agency
Software company
Marketing consultant
```

## 3. Address

This must match the site's schema character-for-character:

```
E-23, Harijan Basti
Delhi, Delhi 110096
India
```

When it asks **"Do you serve customers outside this location?"** → **Yes**, and add service areas:

```
Delhi · New Delhi · Noida · Gurugram · Ghaziabad · Faridabad
```

> **Decide before you start:** if you don't meet clients at E-23, choose **"I deliver goods and services to my customers"** and hide the address. A service-area business that displays an address it doesn't receive customers at is a suspension risk. Hidden addresses still rank locally.

## 4. Contact

```
Phone:   +91 93542 23369
Website: https://techgeekstudio.com
```

## 5. Description (750 char max — this is 712)

```
TechGeekStudio is a Delhi-based digital marketing and web development agency helping small and mid-sized businesses get found on Google and turn that traffic into enquiries. We work across SEO, Google Ads and paid social, website and Shopify development, UI/UX design, and AI automation that handles follow-up so leads do not go cold.

Our approach is straightforward: understand what actually drives revenue for your business, fix the technical and content gaps holding your site back, then measure everything against enquiries rather than vanity metrics. No lock-in contracts and no long onboarding.

Serving Delhi NCR and clients across India. Free website and SEO audit available with 24-hour turnaround.
```

## 6. Services

Add each with its own short description — services are a ranking surface most businesses leave empty:

| Service | Description |
|---|---|
| Search Engine Optimization | Technical SEO, content and local SEO to rank for the searches your buyers actually make. |
| Google Ads Management | Paid search built around cost per qualified lead, not clicks. |
| Website Design & Development | Fast, mobile-first sites built to convert visitors into enquiries. |
| Shopify Development | Storefronts and Shopify SEO for D2C brands. |
| Social Media Marketing | Content and paid social for Facebook, Instagram and LinkedIn. |
| AI Automation & Chatbots | Automated lead capture and follow-up so enquiries get a reply in minutes. |
| UI/UX Design | Interface and experience design for web and mobile products. |

## 7. Hours

```
Monday–Saturday   10:00 – 19:00
Sunday            Closed
```

## 8. Verification

Google will offer postcard, phone, email or video. **Video verification is usually fastest for service-area businesses** — have ready: signage or branded material, the workspace, and something proving you manage the business (invoice, utility bill, bank letter showing the address).

Postcards to Indian addresses can take 2–3 weeks and sometimes never arrive. Prefer video if offered.

---

## After it goes live — this is the part that actually matters

The profile alone does little. **Reviews are the lever.**

1. **Get your first 5 reviews within the first week.** You have ~12 real client sites in the portfolio — Opulent Echoes, Monk & Mei, AutoNexus, Montrose Pet Clinic and the rest. Message them personally, not as a bulk mailout.
2. **Use your review short-link** (Google gives you one) — never ask people to "search for us", they won't.
3. **Reply to every review**, including the good ones. Response rate is a visible signal.
4. **Post weekly** via GBP Posts — the blog autopilot already writes content daily, so this is copy-paste.
5. **Add photos**: team, workspace, and screenshots of work. Listings with photos get materially more interaction than those without.

## Then tell me — one config change turns the site on

The site already has a `<GoogleReviews />` component on the homepage that renders your real reviews in Google's own styling. It shows nothing today because it has no credentials.

Once the profile is live, send me the **Place ID** (get it at https://developers.google.com/maps/documentation/places/web-service/place-id) and set `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` in the backend `.env.production`. Reviews then appear on the site automatically.

That closes the biggest trust gap the conversion audit found: **0 reviews, no profile, nothing on the site proving other people have paid you.**
