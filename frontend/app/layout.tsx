import type { Metadata } from "next";
import "./globals.css";
import { Syne, Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import QuickLinksSection from "@/components/sections/QuickLinksSection";
import CustomCursor from "@/components/common/CustomCursor";
import SmoothScroll from "@/components/common/SmoothScroll";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import ExitIntentPopup from "@/components/common/ExitIntentPopup";
import MobileCTABar from "@/components/common/MobileCTABar";
import ClientWidgets from "@/components/common/ClientWidgets";
import { AuthProvider } from "@/contexts/AuthContext";

// Self-hosted fonts — downloaded at build time, zero external requests
const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TechGeekStudio — AI-Powered Digital Marketing Agency India",
  description:
    "India's smartest AI-powered digital marketing studio. From SEO dominance to full-funnel growth — we engineer results for 500+ brands.",
  keywords: [
    "digital marketing agency India",
    "SEO company India",
    "AI SEO automation",
    "best SEO agency Mumbai",
    "affordable digital marketing",
    "TechGeekStudio",
  ],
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
      "India's smartest AI-powered digital marketing studio. 500+ clients, 10M+ traffic generated, 98% retention.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "TechGeekStudio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TechGeekStudio — AI-Powered Digital Marketing",
    description: "India's smartest AI-powered digital marketing studio.",
    creator: "@techgeekstudio",
    images: ["/og-image.jpg"],
  },
  alternates: {
    canonical: "https://techgeekstudio.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const fontClasses = [syne.variable, plusJakarta.variable, inter.variable, jetbrainsMono.variable].join(" ");

  return (
    <html lang="en" className={fontClasses}>
      <head />
      <body>
        <a href="#main-content" className="skip-to-content">Skip to main content</a>
        <AuthProvider>
          <CustomCursor />
          <AnnouncementBar />
          <SmoothScroll>
            <Navbar />
            <main id="main-content">{children}</main>
            <QuickLinksSection />
            <Footer />
            <MobileBottomNav />
            <ExitIntentPopup />
            <MobileCTABar />
            <ClientWidgets />
          </SmoothScroll>
        </AuthProvider>
      </body>
    </html>
  );
}
