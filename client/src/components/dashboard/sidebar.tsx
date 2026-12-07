"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, DatabaseBackup, Monitor, Moon, Sun } from "lucide-react";
import { getActiveProject } from "@/lib/db";
import { Logo } from "@/components/ui/Logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isActive, navGroups } from "@/components/dashboard/nav";
import { ProjectSwitcher } from "@/components/dashboard/project-switcher";
import { useDashboardTheme } from "@/components/dashboard/theme";
import { cn } from "@/lib/utils";

const itemCls =
  "h-11 data-[active=true]:bg-secondary! data-[active=true]:font-medium data-[active=true]:shadow-[inset_3px_0_0_var(--color-brand)]";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const { theme, toggle } = useDashboardTheme();
  const project = useLiveQuery(() => getActiveProject(), []);
  const collapsed = !isMobile && state === "collapsed";

  function closeMobile() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="gap-3 p-3">
        <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && (
            <Link
              href="/dashboard"
              aria-label="RollCard dashboard"
              onClick={closeMobile}
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Logo />
            </Link>
          )}
          <SidebarTrigger className="size-9 [&_svg]:size-5" />
        </div>
        <ProjectSwitcher collapsed={collapsed} />
      </SidebarHeader>

      <SidebarContent className="px-2 pb-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const activeOrBatch =
                    isActive(item.href, pathname) ||
                    (item.href === "/dashboard/sections" && pathname.startsWith("/batch"));

                  if (item.disabled) {
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          tooltip={item.name}
                          aria-disabled="true"
                          tabIndex={-1}
                          className={cn(itemCls, "cursor-not-allowed opacity-60 hover:bg-transparent")}
                        >
                          <Icon />
                          <span>{item.name}</span>
                          {item.badge && (
                            <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
                              {item.badge}
                            </span>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={activeOrBatch}
                        tooltip={item.name}
                        className={itemCls}
                      >
                        <Link
                          href={item.href}
                          onClick={closeMobile}
                          aria-current={activeOrBatch ? "page" : undefined}
                        >
                          <Icon />
                          <span>{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            type="button"
            className={cn(
              "flex w-full items-center gap-2 rounded-lg p-2 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              collapsed && "justify-center",
            )}
            aria-label="This device"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Monitor className="size-4" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">This device</span>
                <span className="truncate text-xs text-muted-foreground">Data lives in your browser</span>
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuLabel>
              {project ? project.name : "RollCard"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={toggle}>
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/backup" onClick={closeMobile}>
                <DatabaseBackup className="size-4" />
                Backup
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" onClick={closeMobile}>
                <ArrowLeft className="size-4" />
                Back to website
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
