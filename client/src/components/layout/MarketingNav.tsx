"use client";

import { useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { Building2, GraduationCap, Menu } from "lucide-react";
import { getActiveProject } from "@/lib/db";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const linkCls =
  "inline-flex h-10 items-center rounded-md bg-transparent px-3 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-transparent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const useCases = [
  {
    title: "Schools",
    text: "Class and section, roll numbers, blood group, parent name and contact.",
    icon: GraduationCap,
  },
  {
    title: "Offices",
    text: "Department and team, employee ID, designation and emergency contact.",
    icon: Building2,
  },
];

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const project = useLiveQuery(() => getActiveProject(), []);
  const ctaLabel = project ? "Open dashboard" : "Get started";
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="RollCard home">
            <Logo />
          </Link>

          <div className="hidden md:block">
            <NavigationMenu
              className={cn(
                "static max-w-none",
                "[&>.absolute]:inset-x-0 [&>.absolute]:top-full [&>.absolute]:w-full",
                "[&_[data-slot=navigation-menu-viewport]]:mt-0 [&_[data-slot=navigation-menu-viewport]]:w-full!",
                "[&_[data-slot=navigation-menu-viewport]]:rounded-none [&_[data-slot=navigation-menu-viewport]]:border-0 [&_[data-slot=navigation-menu-viewport]]:border-b",
                "[&_[data-slot=navigation-menu-viewport]]:border-line [&_[data-slot=navigation-menu-viewport]]:shadow-none [&_[data-slot=navigation-menu-viewport]]:ring-0",
              )}
            >
              <NavigationMenuList className="gap-1">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={linkCls}>
                    <Link href="/#how">How it works</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuTrigger
                    className={cn(
                      linkCls,
                      "focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-ink",
                    )}
                  >
                    Use cases
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="w-full!">
                    <div className="mx-auto grid max-w-[1120px] gap-4 px-8 py-8 md:grid-cols-2">
                      {useCases.map((u) => {
                        const Icon = u.icon;
                        return (
                          <NavigationMenuLink
                            asChild
                            key={u.title}
                            className="flex-row items-start gap-4 rounded-xl border border-line p-5 hover:bg-subtle"
                          >
                            <Link href="/dashboard">
                              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft">
                                <Icon className="size-5" aria-hidden="true" />
                              </span>
                              <span className="flex flex-col gap-1">
                                <span className="text-[15px] font-semibold text-ink">{u.title}</span>
                                <span className="text-sm leading-relaxed text-muted-foreground">{u.text}</span>
                              </span>
                            </Link>
                          </NavigationMenuLink>
                        );
                      })}
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={linkCls}>
                    <Link href="/#faq">Questions</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className={linkCls}>
            Log in
          </Link>
          <Button asChild className="h-10 px-5 text-[15px]">
            <Link href="/dashboard">{ctaLabel}</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Open menu">
                <Menu className="size-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 sm:max-w-xs">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-full flex-col px-6 py-8">
                <Logo />
                <nav className="mt-8 flex flex-col text-base font-medium" aria-label="Mobile">
                  <Link href="/#how" onClick={close} className="py-3">
                    How it works
                  </Link>
                  <Accordion type="single" collapsible>
                    <AccordionItem value="use-cases" className="border-none">
                      <AccordionTrigger className="py-3 text-base font-medium hover:no-underline">
                        Use cases
                      </AccordionTrigger>
                      <AccordionContent className="flex flex-col gap-1 border-l border-line pl-4">
                        {useCases.map((u) => (
                          <Link key={u.title} href="/dashboard" onClick={close} className="py-2 text-muted-foreground">
                            {u.title}
                          </Link>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                  <Link href="/#faq" onClick={close} className="py-3">
                    Questions
                  </Link>
                  <Link href="/login" onClick={close} className="py-3">
                    Log in
                  </Link>
                </nav>
                <Button asChild className="mt-auto h-12 text-base">
                  <Link href="/dashboard" onClick={close}>
                    {ctaLabel}
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
