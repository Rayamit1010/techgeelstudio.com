"use client";
import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

// Backwards compatibility: redirect ?id=X to /blogs/X/edit
export default function LegacyEditRedirect() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");

  useEffect(() => {
    if (id) {
      router.replace(`/dashboard/blogs/${id}/edit`);
    } else {
      router.replace("/dashboard/blogs");
    }
  }, [id, router]);

  return <div className="dash-loading"><div className="spinner" /></div>;
}
