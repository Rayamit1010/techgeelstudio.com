import type { Metadata } from "next";
import PortalDocuments from "./PortalDocuments";

export const metadata: Metadata = {
  title: "Documents — Client Portal",
  description: "Your reports and documents from TechGeekStudio.",
  robots: { index: false, follow: false },
};

export default function PortalDocumentsPage() {
  return <PortalDocuments />;
}
