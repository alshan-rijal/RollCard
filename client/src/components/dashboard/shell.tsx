"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ensureActiveProject } from "@/lib/db";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";
import { DashboardThemeProvider, useDashboardTheme } from "@/components/dashboard/theme";
import { cn } from "@/lib/utils";

function Frame({ children }: { children: React.ReactNode }) {
  const { theme } = useDashboardTheme();
  const pathname = usePathname();

  // Move focus to the content region on navigation.
  useEffect(() => {
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [pathname]);

  // Persist the active project once on mount if it was never chosen.
  useEffect(() => {
    void ensureActiveProject();
  }, []);

  return (
    <SidebarProvider
      className={cn(
        "dashboard-root h-svh gap-3 overflow-hidden bg-background text-foreground",
        theme === "dark" && "dark",
      )}
      style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.5rem" } as React.CSSProperties}
    >
      <DashboardSidebar />
      <SidebarInset
        id="content"
        tabIndex={-1}
        className="min-w-0 bg-background outline-none md:p-1.5 md:pl-0"
      >
        <DashboardTopbar />
        <div className="flex-1 overflow-y-auto">
          <div className="min-h-full border-x border-b md:rounded-b-2xl">{children}</div>
        </div>
      </SidebarInset>
      <Toaster theme={theme} />
    </SidebarProvider>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardThemeProvider>
      <TooltipProvider delayDuration={0}>
        <Frame>{children}</Frame>
      </TooltipProvider>
    </DashboardThemeProvider>
  );
}
