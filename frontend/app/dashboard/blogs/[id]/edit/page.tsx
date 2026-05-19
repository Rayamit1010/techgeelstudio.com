import EditBlogPageClient from "./EditBlogPageClient";

// Static export: pre-render a single template; .htaccess rewrites any blog ID to this file.
// useParams() reads the actual browser URL, so the correct ID is still available client-side.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: "0" }];
}

export default function EditBlogPage() {
  return <EditBlogPageClient />;
}
