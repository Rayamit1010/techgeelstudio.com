import type { ReactNode } from "react";

/** Preserve native route navigation: no fullscreen wipe or temporarily hidden page. */
export default function Template({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}
