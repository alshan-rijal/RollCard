"use client";

import { useRequireProject } from "@/lib/use-require-project";
import { DashboardHome } from "@/components/dashboard/home/dashboard-home";
import { HomeSkeleton } from "@/components/dashboard/skeletons";

export default function DashboardPage() {
  const { project, loading } = useRequireProject();
  if (loading || !project) return <HomeSkeleton />;
  return <DashboardHome project={project} />;
}
