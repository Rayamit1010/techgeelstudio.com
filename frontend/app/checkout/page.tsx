import type { Metadata } from "next";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout | TechGeekStudio",
  description: "Complete your payment securely with TechGeekStudio.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://techgeekstudio.com/checkout" },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
