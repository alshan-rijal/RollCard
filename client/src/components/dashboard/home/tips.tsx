"use client";

import { useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight, HardDrive, Hash, Image, Languages, Type, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getSetting, setSetting } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Tip {
  title: string;
  text: string;
  icon: LucideIcon;
  tone: "ink" | "brand" | "soft";
}

const tips: Tip[] = [
  { title: "Name photos by roll number", text: "01.jpg goes to roll 1, so matching takes one pass.", icon: Image, tone: "ink" },
  { title: "Keep roll numbers unique", text: "Two people with the same roll in a section collide.", icon: Hash, tone: "brand" },
  { title: "Long names shrink to fit", text: "The card scales long names automatically. No resizing.", icon: Type, tone: "soft" },
  { title: "Nepali / Devanagari works", text: "Cards and the print-ready PDF render Devanagari text.", icon: Languages, tone: "ink" },
  { title: "Keep a backup file", text: "Export your project before clearing browser data.", icon: HardDrive, tone: "brand" },
];

const toneClass: Record<Tip["tone"], string> = {
  ink: "bg-ink text-brand",
  brand: "bg-brand text-ink",
  soft: "bg-brand-soft text-ink",
};

export function Tips() {
  const dismissed = useLiveQuery(() => getSetting<boolean>("tipsDismissed"), []);
  const scrollRef = useRef<HTMLDivElement>(null);

  if (dismissed === true) return null;

  function scrollRight() {
    scrollRef.current?.scrollBy({ left: scrollRef.current.clientWidth, behavior: "smooth" });
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">Tips</h2>
          <p className="mt-1 max-w-prose text-muted-foreground">
            Small things that make a batch of cards come out right the first time.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void setSetting("tipsDismissed", true)}
          className="h-auto shrink-0 self-start rounded-full px-5 py-2.5"
        >
          Close tips
          <X className="size-4" />
        </Button>
      </div>

      <div className="relative overflow-hidden">
        <div ref={scrollRef} className="no-scrollbar flex gap-6 overflow-x-auto scroll-smooth pb-2">
          {tips.map((tip) => {
            const Icon = tip.icon;
            return (
              <article key={tip.title} className="flex w-64 shrink-0 flex-col gap-4">
                <div
                  className={cn(
                    "relative flex aspect-[3/2] w-64 items-center justify-center overflow-hidden rounded-2xl",
                    toneClass[tip.tone],
                  )}
                >
                  <Icon className="size-10" aria-hidden="true" />
                  <span className="absolute bottom-3 left-4 font-mono text-xs opacity-70">
                    RollCard
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-medium">{tip.title}</h3>
                  <p className="text-sm text-muted-foreground">{tip.text}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pointer-events-none absolute right-0 top-0 h-44 w-16 bg-gradient-to-l from-background to-transparent md:w-32" />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={scrollRight}
          className="absolute right-0 top-16 z-10 size-10 rounded-full"
          aria-label="Show more tips"
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>
    </section>
  );
}
