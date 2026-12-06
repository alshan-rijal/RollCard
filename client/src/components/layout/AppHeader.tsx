"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Logo } from "@/components/ui/Logo";
import { HeaderShell } from "@/components/layout/HeaderShell";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLink } from "@/components/layout/NavLink";
import { ProjectMenu } from "@/components/layout/ProjectMenu";

export function AppHeader() {
  const project = useLiveQuery(async () => (await db.projects.toCollection().first()) ?? null);
  const name = project?.name;

  return (
    <HeaderShell>
      <div className="flex min-w-0 items-center gap-5">
        <Link
          href="/dashboard"
          aria-label="RollCard dashboard"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Logo />
        </Link>
        <NavLink href="/dashboard" className="hidden md:inline">
          Dashboard
        </NavLink>
      </div>

      <div className="flex min-w-0 items-center gap-2">
        {name && (
          <span className="hidden max-w-[220px] truncate text-sm text-muted sm:block" title={name}>
            {name}
          </span>
        )}
        <ProjectMenu />
        <MobileMenu
          links={[{ href: "/dashboard", label: "Dashboard" }]}
          footer={
            name ? <span className="truncate px-1 py-2 text-sm text-muted">{name}</span> : null
          }
        />
      </div>
    </HeaderShell>
  );
}
