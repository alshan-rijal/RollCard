"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { db, getActiveProject, setActiveProject } from "@/lib/db";
import { ProjectSetup } from "@/components/batch/ProjectSetup";
import { SetupSkeleton } from "@/components/dashboard/skeletons";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

function SetupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const projects = useLiveQuery(() => db.projects.orderBy("id").toArray(), []);
  const active = useLiveQuery(() => getActiveProject(), []);
  const [manual, setManual] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const creating = manual || (params.get("new") === "1" && !dismissed);

  function stopCreating() {
    setManual(false);
    setDismissed(true);
  }

  if (projects === undefined) return <SetupSkeleton />;

  const showForm = creating || projects.length === 0;
  const isNew = creating || !active;

  async function removeProject() {
    if (!active) return;
    await db.batches.where("projectId").equals(active.id).delete();
    await db.projects.delete(active.id);
    const rest = await db.projects.orderBy("id").toArray();
    if (rest[0]) await setActiveProject(rest[0].id);
    else await db.settings.delete("activeProjectId");
    stopCreating();
    toast.success("Project deleted");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <h1 className="text-2xl font-semibold tracking-tight">
        {showForm && isNew ? "Set up your project" : "Project setup"}
      </h1>
      <p className="mb-8 mt-1 max-w-xl text-muted-foreground">
        Choose what the cards are for and which fields to show. You can change this later.
      </p>

      {showForm ? (
        <div className="flex flex-col gap-6">
          <ProjectSetup
            initial={creating ? undefined : active ?? undefined}
            onDone={() => {
              stopCreating();
              router.push("/dashboard");
            }}
          />
          {projects.length > 0 && (
            <Button
              type="button"
              variant="outline"
              className="w-fit"
              onClick={stopCreating}
            >
              Cancel
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          <section>
            <ProjectSetup
              key={active?.id}
              initial={active ?? undefined}
              onDone={() => router.push("/dashboard")}
            />
          </section>

          <section className="flex flex-col gap-4 border-t pt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Your projects</h2>
              <Button type="button" variant="outline" onClick={() => setManual(true)}>
                <Plus className="size-4" />
                New project
              </Button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {projects.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => void setActiveProject(p.id)}
                    aria-current={active?.id === p.id ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors hover:bg-secondary",
                      active?.id === p.id && "border-primary",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {p.orgType === "office" ? "Office" : "School"}
                      </span>
                    </span>
                    {active?.id === p.id && (
                      <span className="shrink-0 rounded bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                        Active
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {active && (
            <section className="flex flex-col gap-4 rounded-2xl border border-destructive/40 p-6">
              <div>
                <h2 className="text-lg font-semibold text-destructive">Danger zone</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Deleting &ldquo;{active.name}&rdquo; removes its sections and records from this
                  device. This cannot be undone.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-fit">
                    <Trash2 className="size-4" />
                    Delete project
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete {active.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      All sections in this project are removed from this device. Export a backup
                      first if you need them.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={() => void removeProject()}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={<SetupSkeleton />}>
      <SetupInner />
    </Suspense>
  );
}
