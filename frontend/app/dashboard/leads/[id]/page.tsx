import LeadDetailClient from "./LeadDetailClient";

// Static export: pre-render a single template; .htaccess rewrites any lead ID to this file.
// useParams() reads the actual browser URL, so the correct ID is still available client-side.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: "0" }];
}

export default function LeadDetailPage() {
  return <LeadDetailClient />;
}
