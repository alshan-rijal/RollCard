"use client";

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { toast } from "sonner";
import { Archive, Layers, Plus } from "lucide-react";
import {
  archiveBatch,
  db,
  deleteBatch,
  duplicateBatch,
  getSetting,
  restoreBatch,
  setSetting,
  type Batch,
  type BatchStatus,
  type Project,
} from "@/lib/db";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/alert-dialog";
import { SectionCard } from "@/components/dashboard/sections/section-card";
import { SectionsToolbar, type SortMode, type ViewMode } from "@/components/dashboard/sections/toolbar";
import { SectionFormDialog } from "@/components/dashboard/section-form-dialog";
import { cn } from "@/lib/utils";

function sortBatches(batches: Batch[], sort: SortMode): Batch[] {
  const byName = (a: Batch, b: Batch) =>
    a.group.localeCompare(b.group, undefined, { numeric: true }) || a.sub.localeCompare(b.sub);
  const copy = [...batches];
  switch (sort) {
    case "asc":
      return copy.sort(byName);
    case "desc":
      return copy.sort((a, b) => byName(b, a));
    case "people":
      return copy.sort((a, b) => b.studentCount - a.studentCount || byName(a, b));
    default:
      return copy.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 text-center">
      <p className="font-medium">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      {action}
    </div>
  );
}

export function SectionsPage({ project }: { project: Project }) {
  const all = useLiveQuery(
    () => db.batches.where("projectId").equals(project.id).toArray(),
    [project.id],
  );
  const storedView = useLiveQuery(() => getSetting<ViewMode>("viewMode"), []);

  const [sort, setSort] = useState<SortMode>("recent");
  const [filters, setFilters] = useState<BatchStatus[]>([]);
  const [viewOverride, setViewOverride] = useState<ViewMode | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null);

  const view: ViewMode = viewOverride ?? (storedView === "list" ? "list" : "grid");

  const active = useMemo(() => (all ?? []).filter((b) => !b.archived), [all]);
  const archived = useMemo(() => (all ?? []).filter((b) => b.archived), [all]);

  const visible = useMemo(() => {
    const filtered = filters.length ? active.filter((b) => filters.includes(b.status)) : active;
    return sortBatches(filtered, sort);
  }, [active, filters, sort]);
  const visibleArchive = useMemo(() => sortBatches(archived, sort), [archived, sort]);

  function setView(v: ViewMode) {
    setViewOverride(v);
    void setSetting("viewMode", v);
  }

  function toggleFilter(s: BatchStatus) {
    setFilters((f) => (f.includes(s) ? f.filter((x) => x !== s) : [...f, s]));
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const b = deleteTarget;
    setDeleteTarget(null);
    await deleteBatch(b.id);
    toast("Section deleted", {
      duration: 6000,
      action: { label: "Undo", onClick: () => void restoreBatch(b) },
    });
  }

  async function archive(b: Batch) {
    await archiveBatch(b.id, true);
    toast("Section archived", {
      duration: 6000,
      action: { label: "Undo", onClick: () => void archiveBatch(b.id, false) },
    });
  }

  async function restore(b: Batch) {
    await archiveBatch(b.id, false);
    toast.success("Section restored");
  }

  async function duplicate(b: Batch) {
    const id = await duplicateBatch(b.id);
    if (id != null) toast.success("Section duplicated");
  }

  const gridClass = cn(
    view === "grid" ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-3",
  );

  const renderList = (batches: Batch[], isArchive: boolean) => (
    <div className={gridClass}>
      {batches.map((b) => (
        <SectionCard
          key={b.id}
          batch={b}
          project={project}
          archived={isArchive}
          view={view}
          onRename={() => setEditing(b)}
          onDuplicate={() => void duplicate(b)}
          onArchive={() => void archive(b)}
          onRestore={() => void restore(b)}
          onDelete={() => setDeleteTarget(b)}
        />
      ))}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sections</h1>
          <p className="mt-1 text-muted-foreground">
            {active.length} {active.length === 1 ? "section" : "sections"}
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="size-4" />
          Add section
        </Button>
      </div>

      <Tabs defaultValue="sections" className="mt-6 gap-6">
        <div className="flex flex-col gap-4 border-b pb-3 lg:flex-row lg:items-center lg:justify-between">
          <TabsList variant="line" className="h-9 w-full gap-0 bg-transparent p-0 sm:w-auto">
            <TabsTrigger value="sections" className="gap-2">
              <Layers className="size-4" />
              Sections
            </TabsTrigger>
            <TabsTrigger value="archive" className="gap-2">
              <Archive className="size-4" />
              Archive
            </TabsTrigger>
          </TabsList>

          <SectionsToolbar
            groupLabel={project.groupLabel}
            sort={sort}
            setSort={setSort}
            filters={filters}
            toggleFilter={toggleFilter}
            clearFilters={() => setFilters([])}
            view={view}
            setView={setView}
          />
        </div>

        <TabsContent value="sections">
          {active.length === 0 ? (
            <EmptyState
              title="No sections yet"
              text={`Add your first ${project.groupLabel.toLowerCase()} and ${project.subLabel.toLowerCase()} to get started.`}
              action={
                <Button className="mt-2" onClick={() => setAddOpen(true)}>
                  <Plus className="size-4" />
                  Add section
                </Button>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              title="Nothing matches these filters"
              text="Clear or change the active status filters."
              action={
                <Button variant="outline" className="mt-2" onClick={() => setFilters([])}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            renderList(visible, false)
          )}
        </TabsContent>

        <TabsContent value="archive">
          {archived.length === 0 ? (
            <EmptyState title="Archive is empty" text="Archived sections appear here." />
          ) : (
            renderList(visibleArchive, true)
          )}
        </TabsContent>
      </Tabs>

      <SectionFormDialog open={addOpen} onOpenChange={setAddOpen} project={project} />
      <SectionFormDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        project={project}
        batch={editing ?? undefined}
      />

      <AlertDialog open={deleteTarget !== null} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteTarget ? `${project.groupLabel} ${deleteTarget.group} - ${deleteTarget.sub}` : "section"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Its people and photos are removed from this device. You can undo right after.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void confirmDelete()}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
