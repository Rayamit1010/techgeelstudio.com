import type { Metadata } from "next";
import PortalLogin from "./PortalLogin";

export const metadata: Metadata = {
  title: "Client Login",
  description: "Log in to the TechGeekStudio client portal.",
  robots: { index: false, follow: false },
};

export default function PortalLoginPage() {
  return <PortalLogin />;
}
