"use client";
import { useSearchParams } from "next/navigation";
import EditBlogPageClient from "../[id]/edit/EditBlogPageClient";

export default function BlogFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <EditBlogPageClient key={id} postId={id} />;
}
