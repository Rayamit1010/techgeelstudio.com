import type { Metadata } from "next";
import PortalInvoices from "./PortalInvoices";

export const metadata: Metadata = {
  title: "Invoices — Client Portal",
  description: "Your invoices with TechGeekStudio.",
  robots: { index: false, follow: false },
};

export default function PortalInvoicesPage() {
  return <PortalInvoices />;
}
