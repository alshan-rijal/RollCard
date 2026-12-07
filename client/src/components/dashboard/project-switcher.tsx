"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useRouter } from "next/navigation";
import { Building2, Check, ChevronsUpDown, GraduationCap, Plus } from "lucide-react";
import { countBatches, db, getActiveProject, setActiveProject } from "@/lib/db";
import { useSidebar } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function ProjectSwitcher({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const projects = useLiveQuery(() => db.projects.orderBy("id").toArray(), []);
  const active = useLiveQuery(() => getActiveProject(), []);
  const count = useLiveQuery(
    () => (active ? countBatches(active.id) : 0),
    [active?.id],
  );

  const TypeIcon = active?.orgType === "office" ? Building2 : GraduationCap;

  function closeMobile() {
    if (isMobile) setOpenMobile(false);
  }

  async function pick(id: number) {
    await setActiveProject(id);
    closeMobile();
    router.push("/dashboard");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        className={cn(
          "flex w-full items-center gap-2 rounded-xl bg-secondary p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
          collapsed && "size-11 justify-center p-0",
        )}
      >
        <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
          <TypeIcon className="size-4" aria-hidden="true" />
        </span>
        {!collapsed && (
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xs font-medium">
              {active ? active.name : "No project"}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {active
                ? `${active.orgType === "office" ? "Office" : "School"} · ${count ?? 0} ${
                    (count ?? 0) === 1 ? "section" : "sections"
                  }`
                : "Set one up first"}
            </span>
          </span>
        )}
        {!collapsed && (
          <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>Projects</DropdownMenuLabel>
        {(projects ?? []).map((p) => (
          <DropdownMenuItem
            key={p.id}
            onSelect={() => void pick(p.id)}
            className="flex items-center gap-2"
          >
            {p.orgType === "office" ? (
              <Building2 className="size-4 shrink-0 text-muted-foreground" />
            ) : (
              <GraduationCap className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1 truncate">{p.name}</span>
            {active?.id === p.id && <Check className="size-4 shrink-0" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
        {!projects?.length && (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">No projects yet.</p>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/dashboard/setup?new=1")}>
          <Plus className="size-4" />
          New project
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
