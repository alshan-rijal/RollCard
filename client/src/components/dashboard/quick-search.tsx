"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { Search, X } from "lucide-react";
import { db, getActiveProject } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Result {
  id: number;
  title: string;
  key: string;
  people: number;
}

export function QuickSearch() {
  const router = useRouter();
  const project = useLiveQuery(() => getActiveProject(), []);
  const batches = useLiveQuery(() => db.batches.toArray(), []);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState(0);
  const desktopRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);

  const results = useMemo<Result[]>(() => {
    if (!project) return [];
    const q = query.trim().toLowerCase();
    const label = project.groupLabel;
    return (batches ?? [])
      .filter((b) => b.projectId === project.id && !b.archived)
      .map((b) => ({
        id: b.id,
        title: `${label} ${b.group} - ${b.sub}`,
        key: `${b.group}-${b.sub}`,
        people: b.studentCount,
      }))
      // Extend here to match students by name / roll once that data exists.
      .filter((r) => !q || r.title.toLowerCase().includes(q) || r.key.toLowerCase().includes(q))
      .slice(0, 8);
  }, [batches, project, query]);

  function go(id: number) {
    router.push(`/batch?id=${id}`);
    setQuery("");
    setOpen(false);
    setMobileOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const pick = results[active] ?? results[0];
      if (pick) go(pick.id);
    } else if (e.key === "Escape") {
      setQuery("");
      setOpen(false);
      setMobileOpen(false);
    }
  }

  useEffect(() => {
    function onGlobalKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.matchMedia("(max-width: 767px)").matches) setMobileOpen(true);
        else desktopRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    if (mobileOpen) requestAnimationFrame(() => mobileRef.current?.focus());
  }, [mobileOpen]);

  const showResults = open && query.trim().length > 0;

  const input = (ref: React.RefObject<HTMLInputElement | null>, mobile: boolean) => (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        ref={ref}
        type="text"
        value={query}
        placeholder="Search sections"
        aria-label="Search sections"
        className="h-9 w-full rounded-lg border bg-secondary pl-9 pr-16 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        {...(mobile ? { autoFocus: true } : {})}
      />
      {!mobile && query === "" && (
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
          ⌘K
        </span>
      )}
    </div>
  );

  const list = (
    <ul className="max-h-80 overflow-auto py-1 text-sm">
      {results.map((r, i) => (
        <li key={r.id}>
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-3 px-3 py-2 text-left",
              i === active ? "bg-secondary" : "hover:bg-secondary",
            )}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => go(r.id)}
          >
            <span className="min-w-0 flex-1 truncate">{r.title}</span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{r.key}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {r.people} {peopleLabel(project?.orgType)}
            </span>
          </button>
        </li>
      ))}
      {results.length === 0 && (
        <li className="px-3 py-2 text-muted-foreground">No matching sections.</li>
      )}
    </ul>
  );

  return (
    <>
      <div className="relative hidden w-72 md:block">
        {input(desktopRef, false)}
        {showResults && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md">
            {list}
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-9 shrink-0 rounded-full md:hidden"
        aria-label="Search"
        onClick={() => setMobileOpen(true)}
      >
        <Search className="size-4" />
      </Button>

      {mobileOpen && (
        <div className="absolute inset-x-0 top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 md:hidden">
          <div className="relative flex-1">
            {input(mobileRef, true)}
            {showResults && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md">
                {list}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-9 shrink-0 rounded-full"
            aria-label="Close search"
            onClick={() => {
              setMobileOpen(false);
              setQuery("");
            }}
          >
            <X className="size-4" />
          </Button>
        </div>
      )}
    </>
  );
}

function peopleLabel(orgType: string | undefined): string {
  return orgType === "office" ? "employees" : "students";
}
