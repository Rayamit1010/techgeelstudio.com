import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import QuickLinksSection from "@/components/sections/QuickLinksSection";
import CustomCursor from "@/components/common/CustomCursor";
import SmoothScroll from "@/components/common/SmoothScroll";
import ChatWidget from "@/components/chatbot/ChatWidget";
import ExitIntentPopup from "@/components/common/ExitIntentPopup";
import { AuthProvider } from "@/contexts/AuthContext";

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
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-to-content">Skip to main content</a>
        <AuthProvider>
          <CustomCursor />
          <SmoothScroll>
            <Navbar />
            <main id="main-content">{children}</main>
            <QuickLinksSection />
            <Footer />
            <ChatWidget />
            <ExitIntentPopup />
          </SmoothScroll>
        </AuthProvider>
      </body>
    </html>
  );
}
