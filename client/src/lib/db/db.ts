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
}

export const db = new Dexie("rollcard") as Dexie & {
  projects: EntityTable<Project, "id">;
  batches: EntityTable<Batch, "id">;
};

db.version(1).stores({
  projects: "++id",
  batches: "++id, projectId",
});
