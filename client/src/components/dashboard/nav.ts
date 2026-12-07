import type { LucideIcon } from "lucide-react";
import {
  DatabaseBackup,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Settings2,
} from "lucide-react";

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
  badge?: string;
}

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { name: "Home", href: "/dashboard", icon: LayoutDashboard },
      { name: "Sections", href: "/dashboard/sections", icon: Layers },
      {
        name: "Templates",
        href: "/dashboard/templates",
        icon: LayoutTemplate,
        disabled: true,
        badge: "Soon",
      },
    ],
  },
  {
    label: "Admin",
    items: [
      { name: "Project setup", href: "/dashboard/setup", icon: Settings2 },
      { name: "Backup", href: "/dashboard/backup", icon: DatabaseBackup },
    ],
  },
];

export interface PageMeta {
  match: (pathname: string) => boolean;
  title: string;
  icon: LucideIcon;
}

export const pageMeta: PageMeta[] = [
  { match: (p) => p.startsWith("/batch"), title: "Section", icon: Layers },
  { match: (p) => p.startsWith("/dashboard/sections"), title: "Sections", icon: Layers },
  { match: (p) => p.startsWith("/dashboard/setup"), title: "Project setup", icon: Settings2 },
  { match: (p) => p.startsWith("/dashboard/backup"), title: "Backup", icon: DatabaseBackup },
  { match: (p) => p.startsWith("/dashboard"), title: "Home", icon: LayoutDashboard },
];

export function currentPageMeta(pathname: string): PageMeta {
  return pageMeta.find((p) => p.match(pathname)) ?? pageMeta[pageMeta.length - 1];
}

/** True when a nav href is the active route (exact for Home, prefix otherwise). */
export function isActive(href: string, pathname: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}
