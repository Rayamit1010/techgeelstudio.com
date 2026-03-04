"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import BlogEditor from "@/components/dashboard/BlogEditor";

export default function EditBlogPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { token } = useAuth();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !id) { setLoading(false); return; }
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/dashboard/blogs/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setBlog(data?.data || data))
      .finally(() => setLoading(false));
  }, [token, id]);

  if (loading) return <div className="dash-loading"><div className="spinner" /></div>;
  if (!id) return <div className="dash-loading">No blog ID provided.</div>;

  return (
    <BlogEditor
      mode="edit"
      initialData={blog}
      onSuccess={() => {}}
    />
  );
}
