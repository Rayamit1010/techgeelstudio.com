// Keep each route visible through navigation. The studio no longer waits on
// a transition bundle or places an animated wipe over interactive content.
export default function Template({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
