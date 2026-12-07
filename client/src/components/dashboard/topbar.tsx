"use client";

import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { currentPageMeta } from "@/components/dashboard/nav";
import { QuickSearch } from "@/components/dashboard/quick-search";
import { useDashboardTheme } from "@/components/dashboard/theme";

export function DashboardTopbar() {
  const pathname = usePathname();
  const meta = currentPageMeta(pathname);
  const Icon = meta.icon;
  const { theme, toggle } = useDashboardTheme();

  return (
    <header className="relative flex h-16 shrink-0 items-center justify-between gap-3 border bg-background px-4 md:rounded-t-2xl md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-9 shrink-0 [&_svg]:size-5 md:hidden" />
        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h1 className="truncate text-lg font-medium leading-none">{meta.title}</h1>
        </div>
      </div>

      <QuickSearch />

      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-9 shrink-0 rounded-full"
        onClick={toggle}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </Button>
    </header>
  );
}
