"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import BlogEditor from "@/components/dashboard/BlogEditor";

export default function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [blog, setBlog] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!token || !id) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/dashboard/blogs/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setBlog(data?.data || data))
      .catch(() => setLoadFailed(true));
  }, [token, id]);

  if (!id) return <div className="dash-loading">No blog ID provided.</div>;
  if (loadFailed) return <div className="dash-loading">Unable to load this blog right now.</div>;
  if (!token || !blog) return <div className="dash-loading"><div className="spinner" /></div>;

  return (
    <BlogEditor
      mode="edit"
      initialData={blog}
      onSuccess={() => {}}
    />
  );
}
