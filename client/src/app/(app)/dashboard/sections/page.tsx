"use client";

import { useRequireProject } from "@/lib/use-require-project";
import { SectionsPage } from "@/components/dashboard/sections/sections-page";
import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function SectionsRoute() {
  const { project, loading } = useRequireProject();
  if (loading || !project) return <PageSkeleton />;
  return <SectionsPage project={project} />;
}
