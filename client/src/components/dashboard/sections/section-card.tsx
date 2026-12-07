"use client";

import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  EllipsisVertical,
  ExternalLink,
  Copy,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Batch, Project } from "@/lib/db";
import { StatusDot } from "@/components/batch/StatusDot";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ViewMode } from "@/components/dashboard/sections/toolbar";
import { cn } from "@/lib/utils";

interface Props {
  batch: Batch;
  project: Project;
  archived: boolean;
  view: ViewMode;
  onRename: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onDelete: () => void;
}

const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export function SectionCard({
  batch,
  project,
  archived,
  view,
  onRename,
  onDuplicate,
  onArchive,
  onRestore,
  onDelete,
}: Props) {
  const title = `${project.groupLabel} ${batch.group} - ${batch.sub}`;
  const people = project.orgType === "school" ? "students" : "employees";
  const list = view === "list";

  return (
    <article
      className={cn(
        "group relative rounded-2xl border p-5 motion-safe:transition-colors motion-safe:hover:bg-secondary",
        list ? "flex items-center gap-4" : "flex flex-col gap-4",
      )}
    >
      <Link
        href={`/batch?id=${batch.id}`}
        aria-label={title}
        className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />

      <div className={cn("relative z-10 min-w-0 flex-1", !list && "pointer-events-none")}>
        <h3 className="truncate font-semibold">{title}</h3>
        <p className="mt-0.5 font-mono text-[13px] text-muted-foreground">
          {batch.group}-{batch.sub}-xx
        </p>
      </div>

      <div
        className={cn(
          "relative z-10 flex items-center text-sm text-muted-foreground",
          list ? "shrink-0 gap-6" : "pointer-events-none flex-wrap gap-x-4 gap-y-1",
        )}
      >
        <span className="whitespace-nowrap">
          {batch.studentCount} {people}
        </span>
        <StatusDot status={batch.status} />
        <time className="whitespace-nowrap" dateTime={new Date(batch.updatedAt).toISOString()}>
          Updated {dateFmt.format(batch.updatedAt)}
        </time>
      </div>

      <div className={cn("relative z-10 shrink-0", !list && "absolute right-3 top-3")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={`More options for ${title}`}
            >
              <EllipsisVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem asChild>
              <Link href={`/batch?id=${batch.id}`}>
                <ExternalLink className="size-4" />
                Open
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onRename}>
              <Pencil className="size-4" />
              Rename
            </DropdownMenuItem>
            {!archived && (
              <DropdownMenuItem onSelect={onDuplicate}>
                <Copy className="size-4" />
                Duplicate
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            {archived ? (
              <DropdownMenuItem onSelect={onRestore}>
                <ArchiveRestore className="size-4" />
                Restore
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onSelect={onArchive}>
                <Archive className="size-4" />
                Archive
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  );
}
