"use client";

import { useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { FIELDS } from "@/lib/fields";
import { Button } from "@/components/ui/ActionButton";
import { Input } from "@/components/ui/TextField";
import { ProjectSetup } from "@/components/batch/ProjectSetup";
import { StatusDot } from "@/components/batch/StatusDot";

export default function DashboardPage() {
  // undefined = loading, null = no project yet
  const project = useLiveQuery(async () => (await db.projects.toCollection().first()) ?? null);
  const batches = useLiveQuery(
    async () => (project ? db.batches.where("projectId").equals(project.id).toArray() : []),
    [project?.id],
  );

  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [group, setGroup] = useState("");
  const [sub, setSub] = useState("");
  const [error, setError] = useState("");

  if (project === undefined) {
    return (
      <main id="content" tabIndex={-1} className="mx-auto max-w-[1120px] px-8 py-16 text-muted">
        Loading…
      </main>
    );
  }

  if (project === null) {
    return (
      <main id="content" tabIndex={-1} className="mx-auto max-w-[1120px] px-8 py-14">
        <h1 className="mb-2 text-[32px] font-extrabold tracking-tight">Set up your project</h1>
        <p className="mb-10 max-w-xl text-muted">
          Choose what the cards are for and which fields to show. You can change this later.
        </p>
        <ProjectSetup />
      </main>
    );
  }

  const p = project;
  const sorted = [...(batches ?? [])].sort(
    (a, b) =>
      a.group.localeCompare(b.group, undefined, { numeric: true }) ||
      a.sub.localeCompare(b.sub),
  );
  const labelOf = (id: string) => FIELDS[p.orgType].find((f) => f.id === id)?.label ?? id;

  async function addSection(e: React.FormEvent) {
    e.preventDefault();
    const g = group.trim();
    const s = sub.trim();
    if (!g || !s) return;
    const exists = (batches ?? []).some(
      (b) => b.group.toLowerCase() === g.toLowerCase() && b.sub.toLowerCase() === s.toLowerCase(),
    );
    if (exists) {
      setError(`${p.groupLabel} ${g} - ${s} already exists.`);
      return;
    }
    await db.batches.add({
      projectId: p.id,
      group: g,
      sub: s,
      status: "draft",
      studentCount: 0,
      createdAt: Date.now(),
    });
    setGroup("");
    setSub("");
    setError("");
    setAdding(false);
  }

  async function removeSection(id: number, title: string) {
    if (window.confirm(`Delete ${title}? Its students and photos will be removed.`)) {
      await db.batches.delete(id);
    }
  }

  if (editing) {
    return (
      <main id="content" tabIndex={-1} className="mx-auto max-w-[1120px] px-8 py-14">
        <h1 className="mb-10 text-[32px] font-extrabold tracking-tight">Edit setup</h1>
        <ProjectSetup initial={p} onDone={() => setEditing(false)} />
      </main>
    );
  }

  return (
    <main id="content" tabIndex={-1} className="mx-auto max-w-[1120px] px-8 py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-extrabold tracking-tight">{p.name}</h1>
          <p className="mt-1 text-muted">
            {sorted.length} {sorted.length === 1 ? "section" : "sections"}
          </p>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={() => setEditing(true)} className="text-[15px] font-semibold">
            Edit setup
          </button>
          <Button variant="small" onClick={() => setAdding((v) => !v)}>
            <Plus size={18} className="mr-1.5" /> Add {p.subLabel.toLowerCase()}
          </Button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {p.fields.map((id) => (
          <span key={id} className="rounded-md bg-subtle px-2.5 py-1 text-[13px] text-muted">
            {labelOf(id)}
          </span>
        ))}
      </div>

      {adding && (
        <form
          onSubmit={addSection}
          className="mt-8 flex flex-wrap items-end gap-4 border-y border-line py-6"
        >
          <div className="w-40">
            <Input
              label={p.groupLabel}
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder={p.orgType === "school" ? "5" : "Accounts"}
              required
            />
          </div>
          <div className="w-40">
            <Input
              label={p.subLabel}
              value={sub}
              onChange={(e) => setSub(e.target.value)}
              placeholder={p.orgType === "school" ? "A" : "Main"}
              required
            />
          </div>
          <Button type="submit" className="h-[46px] py-0">Add</Button>
          {error && <p className="w-full text-sm text-red-600">{error}</p>}
        </form>
      )}

      {sorted.length === 0 ? (
        <div className="mt-12 border-t border-line pt-10">
          <h2 className="text-xl font-semibold">No sections yet</h2>
          <p className="mt-2 max-w-md text-muted">
            Add your first {p.subLabel.toLowerCase()}, for example {p.groupLabel} 5, {p.subLabel} A.
            Each one gets its own Excel sheet and photo ZIP.
          </p>
        </div>
      ) : (
        <ul className="mt-10 border-t border-line">
          {sorted.map((b) => {
            const title = `${p.groupLabel} ${b.group} - ${b.sub}`;
            return (
              <li
                key={b.id}
                className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-line py-5"
              >
                <div className="min-w-[160px] flex-1">
                  <div className="text-lg font-semibold">{title}</div>
                  <div className="font-mono text-[13px] text-muted">
                    {b.group}-{b.sub}-xx
                  </div>
                </div>
                <div className="w-28 text-sm text-muted">{b.studentCount} people</div>
                <div className="w-40"><StatusDot status={b.status} /></div>
                <Link href={`/batch?id=${b.id}`} className="text-[15px] font-semibold underline">
                  Open
                </Link>
                <button
                  onClick={() => removeSection(b.id, title)}
                  aria-label={`Delete ${title}`}
                  className="p-2 text-muted hover:text-ink"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
