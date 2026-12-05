import { Suspense } from "react";
import BlogFromQuery from "./BlogFromQuery";

export default function BlogEditPage() {
  return <Suspense fallback={<div className="dash-loading"><div className="spinner" /></div>}>
    <BlogFromQuery />
  </Suspense>;
}
