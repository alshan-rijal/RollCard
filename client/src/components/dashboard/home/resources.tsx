"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileSpreadsheet,
  Image,
  Plus,
  Copy,
  Ruler,
  ShieldCheck,
  Settings2,
  DatabaseBackup,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Project } from "@/lib/db";
import { FolderTile } from "@/components/dashboard/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Guide {
  key: string;
  label: string;
  icon: LucideIcon;
  title: string;
  body: React.ReactNode;
}

interface Props {
  project: Project;
  onSample: () => void;
}

function buildGuides(project: Project, onSample: () => void): Guide[] {
  const idLabel = project.orgType === "school" ? "roll number" : "employee ID";
  return [
    {
      key: "excel",
      label: "Sample Excel",
      icon: FileSpreadsheet,
      title: "Sample Excel",
      body: (
        <>
          <p>
            Download a template with the fields you picked and the {idLabel} first. Fill it in and
            keep the same column names.
          </p>
          <Button type="button" onClick={onSample} className="mt-2 w-fit">
            Download sample Excel
          </Button>
        </>
      ),
    },
    {
      key: "photos",
      label: "Photo naming guide",
      icon: Image,
      title: "Photo naming guide",
      body: (
        <p>
          Name each photo after the {idLabel}: a {idLabel} of 1 becomes 01.jpg. Put them in one
          folder, zip it, and upload. Photos that don&apos;t match are listed so you can fix them.
        </p>
      ),
    },
    {
      key: "size",
      label: "Card size guide",
      icon: Ruler,
      title: "Card size guide",
      body: (
        <p>
          Cards print on A4 with crop marks, once per 85.6 × 54 mm card (the size of a bank card).
          Print at 100% scale — don&apos;t let the printer &ldquo;fit to page&rdquo;.
        </p>
      ),
    },
    {
      key: "privacy",
      label: "Privacy",
      icon: ShieldCheck,
      title: "Privacy",
      body: (
        <p>
          Everything runs in your browser. Excel sheets and photos are never uploaded, and the data
          stays on this device until you clear it or export a backup.
        </p>
      ),
    },
  ];
}

export function Resources({ project, onSample }: Props) {
  const [openGuide, setOpenGuide] = useState<Guide | null>(null);
  const guides = buildGuides(project, onSample);

  return (
    <section className="flex flex-1 flex-col gap-6 lg:max-w-lg">
      <h2 className="text-lg font-semibold">Resources</h2>
      <div className="grid w-full grid-cols-2 gap-4">
        {guides.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => setOpenGuide(g)}
              className="group flex flex-col items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-secondary">
                <span className="relative flex size-20 items-center justify-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-1">
                  <FolderTile className="absolute inset-0 size-full" />
                  <Icon className="relative z-10 mt-4 size-6 motion-safe:transition-transform motion-safe:group-hover:scale-110" />
                </span>
              </span>
              <span className="font-medium">{g.label}</span>
            </button>
          );
        })}
      </div>

      <Dialog open={openGuide !== null} onOpenChange={(o) => !o && setOpenGuide(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{openGuide?.title}</DialogTitle>
            <DialogDescription>Quick guide</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">{openGuide?.body}</div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function Shortcuts({
  hasSections,
  onAdd,
  onDuplicate,
}: {
  hasSections: boolean;
  onAdd: () => void;
  onDuplicate: () => void;
}) {
  const rows: {
    label: string;
    icon: LucideIcon;
    onClick?: () => void;
    href?: string;
    disabled?: boolean;
  }[] = [
    { label: "Add section", icon: Plus, onClick: onAdd },
    { label: "Duplicate section", icon: Copy, onClick: onDuplicate, disabled: !hasSections },
    { label: "Edit setup", icon: Settings2, href: "/dashboard/setup" },
    { label: "Back up project", icon: DatabaseBackup, href: "/dashboard/backup" },
  ];

  const rowClass =
    "group flex h-16 w-full items-center justify-between rounded-2xl bg-secondary px-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

  const inner = (r: (typeof rows)[number]) => {
    const Icon = r.icon;
    return (
      <>
        <span className="flex items-center gap-4">
          <span className="flex size-8 shrink-0 items-center justify-center">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="font-medium">{r.label}</span>
        </span>
        <ArrowUpRight
          className="size-5 text-muted-foreground motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </>
    );
  };

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h2 className="text-lg font-semibold">Shortcuts</h2>
      <div className="flex w-full flex-col gap-2">
        {rows.map((r) =>
          r.href ? (
            <Link key={r.label} href={r.href} className={rowClass}>
              {inner(r)}
            </Link>
          ) : (
            <button
              key={r.label}
              type="button"
              onClick={r.onClick}
              disabled={r.disabled}
              className={rowClass}
            >
              {inner(r)}
            </button>
          ),
        )}
      </div>
    </section>
  );
}
