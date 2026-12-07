import { z } from "zod";
import { db, type Batch, type Project, type Setting } from "./db";

export const BACKUP_VERSION = 1;

const projectSchema = z.object({
  id: z.number(),
  name: z.string(),
  orgType: z.enum(["school", "office"]),
  groupLabel: z.string(),
  subLabel: z.string(),
  fields: z.array(z.string()),
  createdAt: z.number(),
});

const batchSchema = z.object({
  id: z.number(),
  projectId: z.number(),
  group: z.string(),
  sub: z.string(),
  status: z.enum(["draft", "photos-missing", "ready", "exported"]),
  studentCount: z.number(),
  createdAt: z.number(),
  updatedAt: z.number(),
  archived: z.boolean(),
});

export const backupSchema = z.object({
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.number(),
  projects: z.array(projectSchema),
  batches: z.array(batchSchema),
  settings: z.array(z.object({ key: z.string(), value: z.unknown() })),
});

export type BackupData = z.infer<typeof backupSchema>;

export async function exportBackup(): Promise<BackupData> {
  const [projects, batches, settings] = await Promise.all([
    db.projects.toArray(),
    db.batches.toArray(),
    db.settings.toArray(),
  ]);
  return { version: BACKUP_VERSION, exportedAt: Date.now(), projects, batches, settings };
}

export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseBackup(text: string): BackupData {
  return backupSchema.parse(JSON.parse(text));
}

function insertProject(p: Project): Omit<Project, "id"> {
  return {
    name: p.name,
    orgType: p.orgType,
    groupLabel: p.groupLabel,
    subLabel: p.subLabel,
    fields: p.fields,
    createdAt: p.createdAt,
  };
}

function insertBatch(b: Batch, projectId: number): Omit<Batch, "id"> {
  return {
    projectId,
    group: b.group,
    sub: b.sub,
    status: b.status,
    studentCount: b.studentCount,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    archived: b.archived,
  };
}

/** Import a backup, either alongside existing data ("new") or replacing it. */
export async function importBackup(
  data: BackupData,
  mode: "new" | "replace",
): Promise<number> {
  let count = 0;
  await db.transaction("rw", db.projects, db.batches, db.settings, async () => {
    if (mode === "replace") {
      await Promise.all([db.projects.clear(), db.batches.clear(), db.settings.clear()]);
    }
    const idMap = new Map<number, number>();
    for (const p of data.projects) {
      const newId = await db.projects.add(insertProject(p));
      idMap.set(p.id, newId);
      count += 1;
    }
    for (const b of data.batches) {
      const projectId = idMap.get(b.projectId);
      if (projectId == null) continue;
      await db.batches.add(insertBatch(b, projectId));
    }
    if (mode === "replace") {
      const settings: Setting[] = data.settings.filter((s) => s.key !== "activeProjectId");
      if (settings.length) await db.settings.bulkAdd(settings);
    }
  });
  return count;
}
