"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { db, duplicateBatch, type Batch, type Project } from "@/lib/db";
import { downloadSampleExcel } from "@/lib/sample-excel";
import { ActionCards } from "@/components/dashboard/home/action-cards";
import { GettingStarted } from "@/components/dashboard/home/getting-started";
import { Tips } from "@/components/dashboard/home/tips";
import { Resources, Shortcuts } from "@/components/dashboard/home/resources";
import { SectionFormDialog } from "@/components/dashboard/section-form-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function sortBatches(batches: Batch[]): Batch[] {
  return [...batches].sort(
    (a, b) =>
      a.group.localeCompare(b.group, undefined, { numeric: true }) || a.sub.localeCompare(b.sub),
  );
}

export function DashboardHome({ project }: { project: Project }) {
  const all = useLiveQuery(
    () => db.batches.where("projectId").equals(project.id).toArray(),
    [project.id],
  );
  const batches = sortBatches((all ?? []).filter((b) => !b.archived));
  const [addOpen, setAddOpen] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);

  async function sample() {
    try {
      await downloadSampleExcel(project);
      toast.success("Sample Excel downloaded");
    } catch {
      toast.error("Could not build the Excel file");
    }
  }

  async function duplicate(id: number) {
    const newId = await duplicateBatch(id);
    if (newId != null) {
      toast.success("Section duplicated");
      setDupOpen(false);
    } else {
      toast.error("Could not duplicate that section");
    }
  }

  const hasSections = batches.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-6 md:px-6 md:py-8">
      <ActionCards
        project={project}
        hasSections={hasSections}
        onAdd={() => setAddOpen(true)}
        onDuplicate={() => setDupOpen(true)}
        onSample={() => void sample()}
      />

      <GettingStarted project={project} batches={batches} />

      <Tips />

      <div className="flex flex-col gap-8 lg:flex-row">
        <Resources project={project} onSample={() => void sample()} />
        <Shortcuts
          hasSections={hasSections}
          onAdd={() => setAddOpen(true)}
          onDuplicate={() => setDupOpen(true)}
        />
      </div>

      <SectionFormDialog open={addOpen} onOpenChange={setAddOpen} project={project} />

      <Dialog open={dupOpen} onOpenChange={setDupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Duplicate a section</DialogTitle>
            <DialogDescription>Pick a section to copy into a new one.</DialogDescription>
          </DialogHeader>
          <ul className="flex max-h-72 flex-col gap-1 overflow-auto">
            {batches.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => void duplicate(b.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="truncate">
                    {project.groupLabel} {b.group} - {b.sub}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {b.group}-{b.sub}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
