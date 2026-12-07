"use client";

import { useState } from "react";
import { toast } from "sonner";
import { db, setActiveProject, type OrgType, type Project } from "@/lib/db";
import { FIELDS, LABELS, defaultFields } from "@/lib/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/TextField";

type Props = { initial?: Project; onDone?: () => void };

export function ProjectSetup({ initial, onDone }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [orgType, setOrgType] = useState<OrgType>(initial?.orgType ?? "school");
  const [fields, setFields] = useState<string[]>(initial?.fields ?? defaultFields("school"));
  const [saving, setSaving] = useState(false);

  function changeType(t: OrgType) {
    setOrgType(t);
    setFields(defaultFields(t));
  }

  function toggle(id: string) {
    setFields((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const l = LABELS[orgType];
    const data = {
      name: name.trim(),
      orgType,
      groupLabel: l.group,
      subLabel: l.sub,
      fields,
    };
    if (initial) {
      await db.projects.update(initial.id, data);
      toast.success("Project updated");
    } else {
      const id = await db.projects.add({ ...data, createdAt: Date.now() });
      await setActiveProject(id);
      toast.success("Project created");
    }
    setSaving(false);
    onDone?.();
  }

  return (
    <form onSubmit={save} className="flex max-w-2xl flex-col gap-8">
      <Input
        label={orgType === "school" ? "School name" : "Organisation name"}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={orgType === "school" ? "Sunrise Public School" : "Himal Traders Pvt. Ltd."}
        required
      />

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">This is for</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["school", "office"] as OrgType[]).map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-lg border px-4 py-3 text-[15px] font-semibold ${
                orgType === t ? "border-2 border-brand bg-secondary" : "border-input"
              }`}
            >
              <input
                type="radio"
                name="orgType"
                className="sr-only"
                checked={orgType === t}
                onChange={() => changeType(t)}
              />
              {t === "school" ? "School" : "Office"}
              <span className="block text-xs font-normal text-muted-foreground">
                {LABELS[t].group} / {LABELS[t].sub}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Fields to show on the card</legend>
        <p className="mb-3 text-sm text-muted-foreground">
          Your Excel template will have only these columns. {LABELS[orgType].group} and{" "}
          {LABELS[orgType].sub.toLowerCase()} come from each section, so you don&apos;t type them in.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {FIELDS[orgType].map((f) => {
            const on = fields.includes(f.id);
            return (
              <label
                key={f.id}
                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-[15px] ${
                  on ? "border-brand bg-secondary" : "border-input"
                } ${f.required ? "cursor-not-allowed" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={on}
                  disabled={f.required}
                  onChange={() => toggle(f.id)}
                />
                {f.label}
                {f.required && <span className="ml-auto text-xs text-muted-foreground">Always on</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={saving} className="h-11 px-5">
          {initial ? "Save changes" : "Create project"}
        </Button>
        {initial && (
          <button type="button" onClick={onDone} className="text-[15px] font-semibold">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
