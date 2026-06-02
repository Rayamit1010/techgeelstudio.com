"use client";
import { useEffect } from "react";
import { initScrollDepthTracking } from "@/lib/analytics";

/** Invisible component — attaches scroll depth tracking once on mount. */
export default function ScrollTracker() {
  useEffect(() => {
    const cleanup = initScrollDepthTracking();
    return cleanup;
  }, []);
  return null;
}
