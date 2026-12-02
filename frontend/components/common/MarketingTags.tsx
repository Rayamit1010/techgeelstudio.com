import Script from "next/script";

/**
 * Marketing / conversion pixels — each is env-gated and renders nothing until
 * its ID is provided, so there is zero impact until you opt in.
 *
 *   NEXT_PUBLIC_META_PIXEL_ID        — Meta (Facebook/Instagram) Pixel
 *   NEXT_PUBLIC_GOOGLE_ADS_ID        — Google Ads (AW-XXXXXXXXX); reuses the
 *                                      gtag.js already loaded for GA4
 *   NEXT_PUBLIC_LINKEDIN_PARTNER_ID  — LinkedIn Insight Tag
 *   NEXT_PUBLIC_CLARITY_ID           — Microsoft Clarity (free heatmaps +
 *                                      session replay). Get the 10-char id at
 *                                      clarity.microsoft.com → project → Settings.
 *
 * Conversion events for these pixels are fired from lib/analytics.ts on the
 * same actions that already report to GA4 (lead form, audit request, etc.).
 */
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";
const LINKEDIN_PARTNER_ID = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || "";
// Public Clarity project id (safe to commit — it ships in the page source
// anyway, like the GA4 id). Override via env if you ever rotate projects.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "xm6bumnalq";
/** Google Tag Manager container (GTM-XXXXXXX). Renders nothing until set. */
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";

export default function MarketingTags() {
  return (
    <>
      {/* ── Google Tag Manager ── GA4 stays hard-wired in the layout, so do not
          also add a GA4 config tag inside the container or pageviews double. */}
      {GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
          var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
          j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${GTM_ID}');
        `}</Script>
      )}

      {/* ── Meta Pixel ── */}
      {META_PIXEL_ID && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">{`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}</Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              alt=""
              src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            />
          </noscript>
        </>
      )}

      {/* ── Google Ads (reuses gtag.js loaded for GA4) ── */}
      {GOOGLE_ADS_ID && (
        <Script id="google-ads" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('config', '${GOOGLE_ADS_ID}');
        `}</Script>
      )}

      {/* ── LinkedIn Insight Tag ── */}
      {LINKEDIN_PARTNER_ID && (
        <>
          <Script id="linkedin-insight-init" strategy="afterInteractive">{`
            window._linkedin_partner_id = '${LINKEDIN_PARTNER_ID}';
            window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
            window._linkedin_data_partner_ids.push('${LINKEDIN_PARTNER_ID}');
          `}</Script>
          <Script id="linkedin-insight" strategy="afterInteractive">{`
            (function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};
            window.lintrk.q=[]}var s=document.getElementsByTagName('script')[0];
            var b=document.createElement('script');b.type='text/javascript';b.async=true;
            b.src='https://snap.licdn.com/li.lms-analytics/insight.min.js';
            s.parentNode.insertBefore(b,s);})(window.lintrk);
          `}</Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              alt=""
              src={`https://px.ads.linkedin.com/collect/?pid=${LINKEDIN_PARTNER_ID}&fmt=gif`}
            />
          </noscript>
        </>
      )}

      {/* ── Microsoft Clarity (heatmaps + session replay) ──
          lazyOnload: Clarity cost 171ms of main thread measured on PageSpeed
          mobile, spent while the page was still hydrating. It records the
          session either way — starting a moment later loses nothing that
          matters for heatmaps, and buys that time back for LCP. */}
      {CLARITY_ID && (
        <Script id="ms-clarity" strategy="lazyOnload">{`
          (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "${CLARITY_ID}");
        `}</Script>
      )}
    </>
  );
}
