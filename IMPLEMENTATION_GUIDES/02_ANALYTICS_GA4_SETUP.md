# Google Analytics 4 + GTM Setup Guide  
## TechGeekStudio Phase 1 - Real-Time Tracking & Conversion Measurement

**Task:** Task #8  
**Effort:** 3-4 hours  
**Critical for:** All Phase 1-3 optimizations (can't measure what you don't track)  
**Timeline:** Complete within 24-48 hours

---

## WHAT YOU'LL SET UP

1. **Google Analytics 4 (GA4)** — Replace old UA, real-time visitor tracking
2. **Google Tag Manager (GTM)** — Centralized tag management (no code changes)
3. **Conversion Goals** — Track form submissions, CTA clicks, calls booked
4. **Event Tracking** — Monitor all user interactions
5. **E-commerce Tracking** — If applicable (future phase)

---

## STEP 1: GA4 Property Setup (30 minutes)

### Create GA4 Property
1. Go to **analytics.google.com**
2. Sign in with Google account (or create one)
3. Click "Create" → "New Property"
4. **Property Name:** "TechGeekStudio"
5. **Reporting Timezone:** Asia/Kolkata (India Standard Time)
6. **Currency:** INR (Indian Rupee)
7. **Select Industry:** "Technology" or "Professional Services"
8. Click "Create"

### Get Measurement ID
After creation, you'll see:
- **Measurement ID:** `G-XXXXXXXXXX` (looks like this)

### Add to .env
Create `.env.local` in `/frontend`:
```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### Update layout.tsx
Add GA4 script to `/frontend/app/layout.tsx`:
```typescript
import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <head>
        {/* GA4 Script */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### Verify Installation
1. Go to your website
2. Open DevTools → Network tab
3. Search for "google-analytics"
4. You should see requests to `www.googletagmanager.com`

---

## STEP 2: Google Tag Manager Setup (45 minutes)

### Create GTM Container
1. Go to **tagmanager.google.com**
2. Click "Create Account"
3. **Account Name:** TechGeekStudio
4. **Container Name:** techgeekstudio.com
5. **Target Platform:** Web
6. Accept terms, click "Create"

### Get Container ID
You'll see: `GTM-XXXXXX`

### Install GTM on Website
Add this to `<head>` in `/frontend/app/layout.tsx` (ABOVE GA4 script):

```html
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXX');</script>
<!-- End Google Tag Manager -->
```

Also add (immediately after `<body>`):
```html
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXX"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
```

---

## STEP 3: Connect GA4 to GTM (15 minutes)

### In GTM Dashboard:
1. Go to **Variables** → Create new variable
2. Type: "Google Analytics: GA4 Configuration"
3. **Measurement ID:** `G-XXXXXXXXXX`
4. Save

### Add GA4 Tag:
1. **Tags** → Create new tag
2. Name: "GA4 Page View"
3. Type: "Google Analytics: GA4 Configuration"
4. Select the variable you just created
5. **Trigger:** "All Pages"
6. Save and publish

---

## STEP 4: Create Conversion Goals (1 hour)

### Goal 1: Form Submission (Free Audit)

**In GA4:**
1. Left sidebar → **Events**
2. Click "Create event"
3. **Event Name:** `form_submission`
4. **Parameter:** `form_type: free_audit`

**In GTM:**
1. Create trigger: "Custom Event"
   - Event Name: `form_submission`
   - Condition: `form_type equals free_audit`
2. Create tag: "Event - Free Audit Submission"
3. Event tracking code:

```javascript
// On successful form submission, fire:
gtag('event', 'form_submission', {
  'form_type': 'free_audit',
  'page_path': window.location.pathname
});

// OR using GTM
dataLayer.push({
  'event': 'form_submission',
  'form_type': 'free_audit'
});
```

### Goal 2: CTA Click (Schedule Call)

```javascript
gtag('event', 'click_cta', {
  'cta_text': 'Schedule Free Call',
  'page': window.location.pathname
});
```

### Goal 3: Download (Lead Magnet)

```javascript
gtag('event', 'file_download', {
  'file_name': 'seo-audit-checklist.pdf',
  'file_type': 'pdf'
});
```

### Goal 4: Phone/WhatsApp Click

```javascript
gtag('event', 'click_phone', {
  'phone_number': '+919354223369',
  'method': 'whatsapp' // or 'call'
});
```

### Goal 5: External Link Click

```javascript
gtag('event', 'click_external', {
  'destination_url': url,
  'link_text': linkText
});
```

---

## STEP 5: Set Up Conversions (30 minutes)

### In GA4:
1. **Admin** → **Events** section
2. For each event, enable as **"Conversion"**
3. Assign a **Conversion Value** (optional)

### Assign Conversion Values:
```
form_submission (free_audit) = ₹500 (estimated value)
click_cta = ₹200
file_download = ₹100
phone_click = ₹300
```

### Create Conversion Report:
1. **Reports** → **Engagement** → **Conversions**
2. Filter by specific conversion types
3. View daily conversion counts

---

## STEP 6: Link Google Search Console (15 minutes)

### Connect Search Console to GA4:
1. **Admin** (gear icon) → **Data Collection and Modification** → **Google Search Console**
2. Click "Link property"
3. Select your GSC property
4. Authorize connection

**Benefits:**
- View which keywords drive traffic
- See click-through rates in GA4
- Monitor search performance

---

## STEP 7: Create Dashboard (30 minutes)

### Dashboard 1: Daily Overview
Widgets:
- Users (today vs yesterday)
- Sessions (compare period)
- Conversion rate
- Average session duration
- Top pages by views
- Top conversion sources

### Dashboard 2: Conversion Funnel
Widgets:
- Free Audit Forms Submitted (daily)
- Schedule Call Clicks (daily)
- Phone/WhatsApp Clicks
- Conversion rate by source
- Conversion rate by page

### Dashboard 3: Traffic Sources
Widgets:
- Organic vs Paid vs Direct vs Referral
- Top referring domains
- Top search keywords (from GSC)
- Social traffic sources

---

## STEP 8: Set Up Real-Time Alerts (Optional, 15 minutes)

### GA4 Alerts:
1. **Admin** → **Conversions**
2. Create alert: "When daily conversions > 10"
3. Create alert: "When bounce rate > 60%"
4. Create alert: "When conversion rate < 1%"

Alerts email you daily if thresholds are hit.

---

## STEP 9: Verification & Testing (30 minutes)

### Verify GA4 is Tracking:
1. Go to your website
2. Click around (forms, CTAs, links)
3. Open **Analytics** → **Real Time**
4. You should see yourself as an active user
5. You should see events firing in real-time

### Verify Events:
1. **Reports** → **Events** 
2. Check that your custom events appear
3. Click on each event to see parameters

### Test Conversions:
1. Submit a test form
2. Check **Conversions** report within 5 minutes
3. You should see the conversion recorded

---

## STEP 10: Connect Email/Chat Platforms (15 minutes each)

### Connect Mailchimp:
1. Mailchimp → Integrations
2. Search "Google Analytics"
3. Grant permission
4. Tag subscribers with utm_source=mailchimp

### Connect Calendly:
Add tracking to booking confirmation page:
```javascript
gtag('event', 'booking_confirmed', {
  'booking_type': 'strategy_call',
  'value': 1000
});
```

---

## IMPLEMENTATION CHECKLIST

Phase 1 - Essentials:
- [ ] GA4 property created
- [ ] Measurement ID added to .env
- [ ] GA4 script in layout.tsx
- [ ] GTM container created
- [ ] GTM script in layout.tsx
- [ ] GA4 connected to GTM
- [ ] Real-time tracking verified

Phase 2 - Conversions:
- [ ] 5 conversion events created
- [ ] Conversion values assigned
- [ ] Conversion report visible
- [ ] GSC linked to GA4
- [ ] Conversion alerts set up

Phase 3 - Integration:
- [ ] Mailchimp connected
- [ ] Calendly events tracked
- [ ] Email click tracking working
- [ ] Dashboard created
- [ ] Team trained on GA4

---

## METRICS TO MONITOR DAILY

### Morning Report (7 AM):
- Sessions yesterday
- New users
- Conversion count
- Top traffic source
- Top converting page

### Weekly Report (Monday):
- Week-over-week growth
- Conversion rate trend
- Traffic source mix
- Device breakdown
- New pages ranking

### Monthly Report (1st):
- Month-over-month trends
- Revenue attributed to organic
- Average customer acquisition cost (CAC)
- Return on marketing spend (ROAS) for paid

---

## TROUBLESHOOTING

| Issue | Solution |
|-------|----------|
| GA4 not showing events | Check GTM is installed, inspect browser console for errors |
| Conversions not tracking | Verify event names match exactly, check trigger conditions in GTM |
| Duplicate data | Check GA4 script isn't loaded twice, clear browser cache |
| Traffic suddenly drops | Check if filters are enabled, verify GA4 tracking code is live |

---

## NEXT STEPS

Once GA4 is live:
1. Run traffic for 7 days to collect baseline data
2. Identify your best-converting pages
3. Identify your biggest traffic sources
4. Use this data to optimize Lead Magnet placement
5. Monitor conversion rate daily as you implement Phase 2

---

**Completion Time:** 3-4 hours  
**Expected Benefit:** Visibility into all user behavior, data-driven optimization

**Once Live:** You'll have complete visibility into:
- Where visitors come from
- What they click and interact with
- Which pages convert best
- Which content drives calls/forms
- ROI on all marketing activities

