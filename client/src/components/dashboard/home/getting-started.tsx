"use client";

import { Check } from "lucide-react";
import type { Batch, Project } from "@/lib/db";
import { cn } from "@/lib/utils";

export function GettingStarted({ project, batches }: { project: Project; batches: Batch[] }) {
  const people = project.orgType === "school" ? "students" : "employees";
  const steps = [
    { title: "Set up the project", text: "Name, type and card fields.", done: true },
    {
      title: `Add a ${project.subLabel.toLowerCase()}`,
      text: `Your first ${project.groupLabel.toLowerCase()} and ${project.subLabel.toLowerCase()}.`,
      done: batches.length > 0,
    },
    {
      title: `Add ${people}`,
      text: "Upload the Excel sheet and photos.",
      done: batches.some((b) => b.studentCount > 0),
    },
  ];
  const nextIndex = steps.findIndex((s) => !s.done);
  if (nextIndex === -1) return null;

  return (
    <section aria-label="Getting started" className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Getting started</h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={cn(
              "flex items-start gap-3 rounded-2xl border p-4",
              i === nextIndex ? "border-brand bg-secondary" : "border",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                s.done
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/40 text-muted-foreground",
              )}
            >
              {s.done ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
            </span>
            <span>
              <span className="block font-semibold">{s.title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
