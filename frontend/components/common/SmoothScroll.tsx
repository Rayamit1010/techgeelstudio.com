import type { ReactNode } from "react";

/** Preserve the existing layout API while using native browser scrolling. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
