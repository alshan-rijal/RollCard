"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { Download, HardDrive, Lock } from "lucide-react";
import {
  downloadJson,
  exportBackup,
  getSetting,
  importBackup,
  parseBackup,
  setSetting,
  type BackupData,
} from "@/lib/db";
import { FileDropzone } from "@/components/batch/FileDropzone";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function BackupPage() {
  const lastBackup = useLiveQuery(() => getSetting<number>("lastBackupAt"), []);
  const [pending, setPending] = useState<BackupData | null>(null);
  const [dropKey, setDropKey] = useState(0);
  const [busy, setBusy] = useState(false);

  async function doExport() {
    const data = await exportBackup();
    downloadJson(data, `rollcard-backup-${new Date().toISOString().slice(0, 10)}.json`);
    await setSetting("lastBackupAt", Date.now());
    toast.success("Backup downloaded");
  }

  async function onFiles(files: File[]) {
    const file = files[0];
    if (!file) return;
    try {
      const data = parseBackup(await file.text());
      setPending(data);
    } catch {
      toast.error("That file is not a RollCard backup");
    }
  }

  async function runImport(mode: "new" | "replace") {
    if (!pending) return;
    setBusy(true);
    try {
      const count = await importBackup(pending, mode);
      toast.success(
        mode === "replace"
          ? "Backup restored"
          : `Imported ${count} ${count === 1 ? "project" : "projects"}`,
      );
      setPending(null);
      setDropKey((k) => k + 1);
    } catch {
      toast.error("Import failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Backup</h1>
      <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
        <Lock className="size-3.5" aria-hidden="true" />
        Your data lives in this browser and can be lost if browser data is cleared.
      </p>

      <section className="mt-8 flex flex-col gap-4 rounded-2xl border p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-secondary">
            <Download className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold">Export a backup</h2>
            <p className="text-sm text-muted-foreground">
              Projects, sections and settings in one .json file.
            </p>
          </div>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <HardDrive className="size-3.5" aria-hidden="true" />
          {lastBackup
            ? `Last backup ${dateFmt.format(lastBackup)}`
            : "No backup yet on this device."}
        </p>
        <Button className="w-fit" onClick={() => void doExport()}>
          <Download className="size-4" />
          Download backup
        </Button>
      </section>

      <section className="mt-8 flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold">Import a backup</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Validate a .json backup, then add its projects or replace everything.
          </p>
        </div>
        <FileDropzone
          key={dropKey}
          title="Choose a backup file"
          description="A .json file exported from RollCard."
          accept={[".json"]}
          acceptedLabel="JSON · one file · up to 25 MB"
          maxFiles={1}
          submitLabel="Check file"
          onSubmit={(files) => void onFiles(files)}
        />
      </section>

      <Dialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import backup</DialogTitle>
            <DialogDescription>
              {pending
                ? `${pending.projects.length} ${
                    pending.projects.length === 1 ? "project" : "projects"
                  } and ${pending.batches.length} sections found.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            &ldquo;Add&rdquo; keeps your current projects and adds these as new ones.
            &ldquo;Replace&rdquo; deletes everything here first.
          </p>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button variant="outline" onClick={() => setPending(null)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => void runImport("new")} disabled={busy}>
              Add as new project
            </Button>
            <Button variant="destructive" onClick={() => void runImport("replace")} disabled={busy}>
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
