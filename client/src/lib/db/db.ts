import Dexie, { type EntityTable } from "dexie";

export type OrgType = "school" | "office";
export type BatchStatus = "draft" | "photos-missing" | "ready" | "exported";

export interface Project {
  id: number;
  name: string;
  orgType: OrgType;
  groupLabel: string; // "Class" or "Department"
  subLabel: string; // "Section" or "Team"
  fields: string[];
  createdAt: number;
}

export interface Batch {
  id: number;
  projectId: number;
  group: string; // e.g. "5"
  sub: string; // e.g. "A"
  status: BatchStatus;
  studentCount: number;
  createdAt: number;
  updatedAt: number;
  archived: boolean;
}

export interface Setting {
  key: string;
  value: unknown;
}

export const db = new Dexie("rollcard") as Dexie & {
  projects: EntityTable<Project, "id">;
  batches: EntityTable<Batch, "id">;
  settings: EntityTable<Setting, "key">;
};

db.version(1).stores({
  projects: "++id",
  batches: "++id, projectId",
});

db.version(2)
  .stores({
    projects: "++id",
    batches: "++id, projectId, archived",
    settings: "key",
  })
  .upgrade(async (tx) => {
    await tx
      .table("batches")
      .toCollection()
      .modify((b: Batch) => {
        b.archived = b.archived ?? false;
        b.updatedAt = b.updatedAt ?? b.createdAt;
      });
  });

// --- settings --------------------------------------------------------------

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const row = await db.settings.get(key);
  return row?.value as T | undefined;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value });
}

// --- active project --------------------------------------------------------

/** The selected project, falling back to the first one. Read-only (safe in liveQuery). */
export async function getActiveProject(): Promise<Project | null> {
  const id = await getSetting<number>("activeProjectId");
  if (id != null) {
    const project = await db.projects.get(id);
    if (project) return project;
  }
  return (await db.projects.orderBy("id").first()) ?? null;
}

/** Persist the resolved active project when the setting is missing or stale. */
export async function ensureActiveProject(): Promise<void> {
  const id = await getSetting<number>("activeProjectId");
  const project = id != null ? await db.projects.get(id) : await db.projects.orderBy("id").first();
  if (!project) {
    if (id != null) await db.settings.delete("activeProjectId");
  } else if (project.id !== id) {
    await setSetting("activeProjectId", project.id);
  }
}

export async function setActiveProject(id: number): Promise<void> {
  await setSetting("activeProjectId", id);
}

// --- batches ---------------------------------------------------------------

export async function countBatches(projectId: number): Promise<number> {
  return db.batches.where("projectId").equals(projectId).count();
}

export async function createBatch(
  projectId: number,
  group: string,
  sub: string,
): Promise<number> {
  const now = Date.now();
  return db.batches.add({
    projectId,
    group,
    sub,
    status: "draft",
    studentCount: 0,
    createdAt: now,
    updatedAt: now,
    archived: false,
  });
}

export async function renameBatch(id: number, group: string, sub: string): Promise<void> {
  await db.batches.update(id, { group, sub, updatedAt: Date.now() });
}

export async function duplicateBatch(id: number): Promise<number | null> {
  const b = await db.batches.get(id);
  if (!b) return null;
  let sub = `${b.sub} copy`;
  let n = 2;
  while (
    await db.batches
      .where("projectId")
      .equals(b.projectId)
      .filter((x) => x.group === b.group && x.sub === sub)
      .count()
  ) {
    sub = `${b.sub} copy ${n++}`;
  }
  const now = Date.now();
  return db.batches.add({
    projectId: b.projectId,
    group: b.group,
    sub,
    status: "draft",
    studentCount: 0,
    createdAt: now,
    updatedAt: now,
    archived: false,
  });
}

export async function archiveBatch(id: number, archived: boolean): Promise<void> {
  await db.batches.update(id, { archived, updatedAt: Date.now() });
}

export async function deleteBatch(id: number): Promise<void> {
  await db.batches.delete(id);
}

/** Restore a deleted batch with its original id (used by the Undo toast). */
export async function restoreBatch(batch: Batch): Promise<void> {
  await db.batches.put(batch);
}
