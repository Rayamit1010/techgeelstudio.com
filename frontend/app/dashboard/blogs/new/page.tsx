"use client";
import { useRouter } from "next/navigation";
import BlogEditor from "@/components/dashboard/BlogEditor";

export default function NewBlogPage() {
  const router = useRouter();
  return (
    <BlogEditor
      mode="create"
      onSuccess={(id) => router.push(`/dashboard/blogs/edit/?id=${id}`)}
    />
  );
}
