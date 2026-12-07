"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { getActiveProject, type Project } from "@/lib/db";

interface RequireProject {
  /** The project once loaded, or null while still loading / when missing. */
  project: Project | null;
  /** True while Dexie is still resolving (show skeletons). */
  loading: boolean;
}

/**
 * The active project for a dashboard page. Redirects to project setup when the
 * user has no project yet, so /dashboard/* never shows empty content.
 */
export function useRequireProject(): RequireProject {
  const router = useRouter();
  const project = useLiveQuery(() => getActiveProject(), []);
  const loading = project === undefined;

  useEffect(() => {
    if (project === null) router.replace("/dashboard/setup");
  }, [project, router]);

  return { project: project ?? null, loading };
}
