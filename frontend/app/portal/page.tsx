import type { Metadata } from "next";
import PortalOverview from "./PortalOverview";

export const metadata: Metadata = {
  title: "Client Portal",
  description: "Your reports, invoices and project status.",
  robots: { index: false, follow: false },
};

export default function PortalHomePage() {
  return <PortalOverview />;
}
