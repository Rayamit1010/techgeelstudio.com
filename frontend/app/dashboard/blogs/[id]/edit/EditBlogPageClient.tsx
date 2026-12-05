"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import BlogEditor from "@/components/dashboard/BlogEditor";

export default function EditBlogPageClient({ postId }: { postId?: string }) {
  const params = useParams<{ id?: string }>();
  const id = postId ?? params?.id ?? "";
  const valid = /^[1-9][0-9]{0,11}$/.test(id);
  const { token } = useAuth();
  const [loaded, setLoaded] = useState<{ id: string; blog: Record<string, unknown> } | null>(null);
  const [failedId, setFailedId] = useState("");

  useEffect(() => {
    if (!token || !valid) return;
    const controller = new AbortController();
    const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${backend}/api/dashboard/blogs/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load blog");
        return response.json();
      })
      .then((data) => {
        const blog = data?.data ?? data;
        if (!blog || String(blog.id) !== id || typeof blog.title !== "string") throw new Error("Unexpected article");
        if (!controller.signal.aborted) {
          setFailedId("");
          setLoaded({ id, blog });
        }
      })
      .catch(() => { if (!controller.signal.aborted) setFailedId(id); });
    return () => controller.abort();
  }, [token, valid, id]);

  if (!valid) return <p role="status" className="dash-loading">No valid blog ID provided.</p>;
  if (failedId === id) return <p role="alert" className="dash-loading">Unable to load this blog right now.</p>;
  if (!token || loaded?.id !== id) return <div className="dash-loading"><div className="spinner" /></div>;
  return <BlogEditor key={id} mode="edit" initialData={loaded.blog} onSuccess={() => {}} />;
}
