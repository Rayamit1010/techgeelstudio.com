"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { PublishedProject } from "@/lib/home-redesign";
import { trackWorkProjectOpen } from "@/lib/analytics";

export default function EditorialProjectLink({ project, children, className }: {
  project: PublishedProject;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={`/portfolio/#${project.slug}`} className={className}
      onClick={() => trackWorkProjectOpen(project.slug, "homepage")}>{children}</Link>
  );
}
