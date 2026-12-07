"use client";

import { Copy, FileSpreadsheet, FolderPlus } from "lucide-react";
import type { Project } from "@/lib/db";
import { cn } from "@/lib/utils";

interface Props {
  project: Project;
  hasSections: boolean;
  onAdd: () => void;
  onDuplicate: () => void;
  onSample: () => void;
}

export function ActionCards({ project, hasSections, onAdd, onDuplicate, onSample }: Props) {
  const actions = [
    {
      title: "Add a section",
      description: `One ${project.groupLabel.toLowerCase()} and ${project.subLabel.toLowerCase()}, ready for its own Excel and photos`,
      icon: FolderPlus,
      onClick: onAdd,
      disabled: false,
    },
    {
      title: "Duplicate a section",
      description: "Copy a section to start the next one — handy for the next year",
      icon: Copy,
      onClick: onDuplicate,
      disabled: !hasSections,
    },
    {
      title: "Download sample Excel",
      description: "A fresh .xlsx template with the fields you chose",
      icon: FileSpreadsheet,
      onClick: onSample,
      disabled: false,
    },
  ];

  return (
    <section aria-label="Quick actions" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {actions.map((a) => {
        const Icon = a.icon;
        return (
          <button
            key={a.title}
            type="button"
            onClick={a.onClick}
            disabled={a.disabled}
            className={cn(
              "flex w-full flex-col items-start gap-8 rounded-2xl border p-4 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
            )}
          >
            <span className="flex size-11 items-center justify-center rounded-lg bg-secondary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-medium">{a.title}</span>
              <span className="text-sm leading-normal text-muted-foreground">{a.description}</span>
            </span>
          </button>
        );
      })}
    </section>
  );
}
