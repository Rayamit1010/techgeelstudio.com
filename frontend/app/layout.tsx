import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import "./studio-polish.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import QuickLinksSection from "@/components/sections/QuickLinksSection";
import SmoothScroll from "@/components/common/SmoothScroll";
import ChatWidget from "@/components/chatbot/ChatWidget";
import ExitIntentPopup from "@/components/common/ExitIntentPopup";
import StickyCtaBar from "@/components/common/StickyCtaBar";
import ProgressBar from "@/components/common/ProgressBar";
import MobileBottomNav from "@/components/common/MobileBottomNav";
import { AuthProvider } from "@/contexts/AuthContext";
import WhatsAppButton from "@/components/common/WhatsAppButton";
import ScrollTracker from "@/components/common/ScrollTracker";
import PageViewBeacon from "@/components/common/PageViewBeacon";
import ConversionTracking from "@/components/common/ConversionTracking";
import MarketingTags from "@/components/common/MarketingTags";

// ── Fonts: self-hosted files, NOT next/font/google ────────────────────────────
// next/font/google downloads the woff2 from fonts.gstatic.com AT BUILD TIME, so
// a hiccup at Google breaks the deploy. That is what killed run #223: every
// Inter file came back 404 and Turbopack failed with 35 module-not-found
// errors, even though nothing in the repo had changed.
//
// These are the same faces, as variable fonts (latin subset), committed to the
// repo — one file per family, ~180KB total. The build is now hermetic: no
// network, no third-party outage, and faster. Regenerate with
// scripts/fetch-fonts.py if a family ever needs to change.
const plusJakartaSans = localFont({
  variable: "--nf-pjs",
  display: "swap",
  src: [
    { path: "./fonts/PlusJakartaSans.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/PlusJakartaSansItalic.woff2", weight: "200 800", style: "italic" },
  ],
});

const inter = localFont({
  variable: "--nf-inter",
  display: "swap",
  src: [{ path: "./fonts/Inter.woff2", weight: "100 900", style: "normal" }],
});

const jetbrainsMono = localFont({
  variable: "--nf-mono",
  display: "swap",
  src: [{ path: "./fonts/JetBrainsMono.woff2", weight: "100 800", style: "normal" }],
});

const syne = localFont({
  variable: "--nf-syne",
  display: "swap",
  src: [{ path: "./fonts/Syne.woff2", weight: "400 800", style: "normal" }],
});

const GA_ID = "G-2EWTKRB03K";

export const metadata: Metadata = {
  title: {
    default: "TechGeekStudio — AI-Powered Digital Marketing Agency India",
    template: "%s | TechGeekStudio",
  },
  description:
    "AI-assisted SEO, PPC, content, and conversion strategy for Indian brands that want cleaner pipeline, sharper reporting, and measurable growth experiments.",
  authors: [{ name: "TechGeekStudio" }],
  creator: "TechGeekStudio",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com"
  ),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://techgeekstudio.com",
    siteName: "TechGeekStudio",
    title: "TechGeekStudio — AI-Powered Digital Marketing Agency",
    description:
      "AI-assisted SEO, PPC, content, and conversion strategy for growing Indian brands.",
    images: [
      {
        url: "https://techgeekstudio.com/og/home.png",
        width: 1200,
        height: 630,
        alt: "TechGeekStudio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TechGeekStudio — AI-Powered Digital Marketing",
    description: "AI-assisted SEO, PPC, content, and conversion strategy.",
    creator: "@techgeekstudio",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [
      { url: "/favicon.svg",        type: "image/svg+xml" },
      { url: "/favicon-32x32.png",  type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png",  type: "image/png", sizes: "16x16" },
      { url: "/favicon.ico",        type: "image/x-icon" },
    ],
    apple:   [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    other:   [{ rel: "icon", url: "/favicon-192x192.png", sizes: "192x192" }],
  },
};

// ── Organisation + LocalBusiness JSON-LD structured data ──────────────────
const ORGANISATION_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
      "@id": "https://techgeekstudio.com/#organization",
      "name": "TechGeekStudio",
      "url": "https://techgeekstudio.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://techgeekstudio.com/favicon-192x192.png",
        "width": 192,
        "height": 192,
      },
      "image": "https://techgeekstudio.com/og/home.png",
      "description": "Delhi-based digital marketing agency specialising in SEO, Google Ads, social media, conversion-focused websites and AI automation for businesses in India, the US, the UK, the Middle East and Australia.",
      "telephone": "+919354223369",
      "email": "hello@techgeekstudio.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "E-23, Harijan Basti",
        "addressLocality": "Delhi",
        "addressRegion": "Delhi",
        "postalCode": "110096",
        "addressCountry": "IN",
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 28.6063,
        "longitude": 77.3152,
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "10:00",
          "closes": "19:00",
        }
      ],
      "priceRange": "₹₹",
      "currenciesAccepted": "INR",
      "paymentAccepted": "Cash, Credit Card, UPI, Bank Transfer",
      "areaServed": ["India", "United States", "United Kingdom", "United Arab Emirates", "Saudi Arabia", "Australia"],
      "knowsAbout": [
        "Search engine optimization", "Local SEO", "Google Ads", "Pay-per-click advertising",
        "Social media marketing", "Content marketing", "Email marketing", "WhatsApp marketing",
        "Conversion rate optimization", "Lead generation", "Web design", "Shopify development",
        "AI automation", "AI agents", "CRM development", "Mobile app development",
      ],
      "serviceType": [
        "SEO Services", "PPC Advertising", "Social Media Marketing",
        "Web Design", "AI Automation", "Content Marketing",
        "Graphic Design", "Mobile App Development", "CRM Development",
      ],
      "founder": { "@type": "Person", "name": "Amit Ray", "jobTitle": "Founder & CEO" },
      "sameAs": [
        "https://www.linkedin.com/company/techgeekstudio",
        "https://www.instagram.com/techgeekstudio",
        "https://twitter.com/techgeekstudio",
        "https://www.facebook.com/profile.php?id=61591901880669",
        "https://in.pinterest.com/techgeekstudio/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://techgeekstudio.com/#website",
      "url": "https://techgeekstudio.com",
      "name": "TechGeekStudio",
      "description": "India's AI-Powered Digital Marketing Agency",
      "publisher": { "@id": "https://techgeekstudio.com/#organization" },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://techgeekstudio.com/blog?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const fontClasses = [
    plusJakartaSans.variable,
    inter.variable,
    jetbrainsMono.variable,
    syne.variable,
  ].join(" ");

  return (
    <html lang="en" className={fontClasses}>
      <head>
        <meta name="theme-color" content="#F8F9FA" />
        {/* ── JSON-LD Structured Data ── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATION_SCHEMA) }}
        />
      </head>
      <body>
        {/* Skip navigation for keyboard/screen-reader users */}
        <a href="#main-content" className="skip-nav">Skip to main content</a>
        <AuthProvider>
          <SmoothScroll>
            <ProgressBar />
            <StickyCtaBar />
            <Navbar />
            <main id="main-content">{children}</main>
            <QuickLinksSection />
            <Footer />
            <ChatWidget />
            <ExitIntentPopup />
            <MobileBottomNav />
            <WhatsAppButton />
            <ScrollTracker />
            <PageViewBeacon />
            <ConversionTracking />
          </SmoothScroll>
        </AuthProvider>
        {/* ── Google Analytics 4 — loaded after interactive for performance ── */}
        {/*
          lazyOnload, not afterInteractive. gtag.js is 183KB with 40% of it
          unused, and afterInteractive fetches and executes it while the page is
          still hydrating — competing with LCP on the one thread that matters.
          lazyOnload waits for the window load event, so it lands after the page
          is usable.

          Measurement is not lost: the inline config below defines gtag() and
          queues into dataLayer immediately, and gtag.js drains that queue when
          it arrives. Pageviews and any events fired before load still report.
          The only real cost is a visitor who leaves before window load, which
          is a fair trade for taking 183KB off the critical path.
        */}
        <Script
          id="ga4-gtm"
          strategy="lazyOnload"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        />
        <Script id="ga4-config" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { page_path: window.location.pathname });
        `}</Script>
        {/* Marketing / conversion pixels — each env-gated, renders nothing until configured */}
        <MarketingTags />
      </body>
    </html>
  );
}
