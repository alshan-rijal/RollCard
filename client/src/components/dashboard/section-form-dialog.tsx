"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createBatch, db, renameBatch, type Batch, type Project } from "@/lib/db";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/TextField";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  batch?: Batch;
}

export function SectionFormDialog({ open, onOpenChange, project, batch }: Props) {
  const lowercaseSub = project.subLabel.toLowerCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{batch ? `Rename ${lowercaseSub}` : "Add a section"}</DialogTitle>
          <DialogDescription>
            A section is one {project.groupLabel.toLowerCase()} and {lowercaseSub} — it gets its own
            Excel sheet and photo set.
          </DialogDescription>
        </DialogHeader>
        {/* Remounts each time the dialog opens, so the form always starts fresh. */}
        <SectionForm
          project={project}
          batch={batch}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function SectionForm({
  project,
  batch,
  onClose,
}: {
  project: Project;
  batch?: Batch;
  onClose: () => void;
}) {
  const [group, setGroup] = useState(batch?.group ?? "");
  const [sub, setSub] = useState(batch?.sub ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const g = group.trim();
    const s = sub.trim();
    if (!g || !s) {
      setError(`Enter both ${project.groupLabel.toLowerCase()} and ${project.subLabel.toLowerCase()}.`);
      return;
    }
    setSaving(true);
    const exists = await db.batches
      .where("projectId")
      .equals(project.id)
      .filter(
        (b) =>
          b.id !== batch?.id &&
          b.group.toLowerCase() === g.toLowerCase() &&
          b.sub.toLowerCase() === s.toLowerCase(),
      )
      .count();
    if (exists) {
      setError(`${project.groupLabel} ${g} - ${s} already exists.`);
      setSaving(false);
      return;
    }
    if (batch) {
      await renameBatch(batch.id, g, s);
      toast.success(`Renamed to ${project.groupLabel} ${g} - ${s}`);
    } else {
      await createBatch(project.id, g, s);
      toast.success(`Added ${project.groupLabel} ${g} - ${s}`);
    }
    setSaving(false);
    onClose();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label={project.groupLabel}
          value={group}
          onChange={(e) => setGroup(e.target.value)}
          placeholder={project.orgType === "school" ? "5" : "Accounts"}
          autoFocus
        />
        <Input
          label={project.subLabel}
          value={sub}
          onChange={(e) => setSub(e.target.value)}
          placeholder={project.orgType === "school" ? "A" : "Main"}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {batch ? "Save" : "Add section"}
        </Button>
      </DialogFooter>
    </form>
  );
}
