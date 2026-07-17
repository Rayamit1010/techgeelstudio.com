import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono, Syne } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import QuickLinksSection from "@/components/sections/QuickLinksSection";
import CustomCursor from "@/components/common/CustomCursor";
import SmoothScroll from "@/components/common/SmoothScroll";
import ChatWidget from "@/components/chatbot/ChatWidget";
import ExitIntentPopup from "@/components/common/ExitIntentPopup";
import StickyCtaBar from "@/components/common/StickyCtaBar";
import ProgressBar from "@/components/common/ProgressBar";
import MobileBottomNav from "@/components/common/MobileBottomNav";
import { AuthProvider } from "@/contexts/AuthContext";
import WhatsAppButton from "@/components/common/WhatsAppButton";
import ScrollTracker from "@/components/common/ScrollTracker";
import MarketingTags from "@/components/common/MarketingTags";

// ── Self-hosted fonts via next/font (no external network request at runtime) ──
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--nf-pjs",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--nf-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--nf-mono",
  display: "swap",
  weight: ["400", "600"],
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--nf-syne",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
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
      "description": "AI-powered digital marketing agency specialising in SEO, PPC, social media, web development, and AI automation for Indian businesses.",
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
      "areaServed": ["India", "UAE", "United States", "United Kingdom"],
      "serviceType": [
        "SEO Services", "PPC Advertising", "Social Media Marketing",
        "Web Design", "AI Automation", "Content Marketing",
        "Graphic Design", "Mobile App Development", "CRM Development",
      ],
      "sameAs": [
        "https://www.linkedin.com/company/techgeekstudio",
        "https://www.instagram.com/techgeekstudio",
        "https://twitter.com/techgeekstudio",
        "https://www.facebook.com/profile.php?id=61591901880669",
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
        <meta name="theme-color" content="#030712" />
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
          <CustomCursor />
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
          </SmoothScroll>
        </AuthProvider>
        {/* ── Google Analytics 4 — loaded after interactive for performance ── */}
        <Script
          id="ga4-gtm"
          strategy="afterInteractive"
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
