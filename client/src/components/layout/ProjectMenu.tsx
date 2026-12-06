"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

// Lightweight dropdown: closes on outside click and Escape.
function SoonItem({ label }: { label: string }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled
      // TODO: not implemented
      className="flex w-full cursor-not-allowed items-center justify-between rounded-md px-3 py-2.5 text-left text-[15px] text-muted"
    >
      {label}
      <span className="text-xs">Soon</span>
    </button>
  );
}

export function ProjectMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 items-center gap-1.5 rounded-lg px-3 text-[15px] font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Project
        <ChevronDown size={16} aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Project"
          className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-line bg-white p-1.5"
        >
          <SoonItem label="Export project file" />
          <SoonItem label="Import project file" />
          <Link
            href="/"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2.5 text-[15px] text-ink transition-colors hover:bg-subtle"
          >
            Back to website
          </Link>
        </div>
      )}
    </div>
  );
}
