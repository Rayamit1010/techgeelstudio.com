import EditBlogPageClient from "./EditBlogPageClient";

// Retain legacy ID routes where the host supports rewrites. New editor links
// use the static /dashboard/blogs/edit/ page with an explicit post ID.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: "0" }];
}

export default function EditBlogPage() {
  return <EditBlogPageClient />;
}
