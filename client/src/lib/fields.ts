import type { OrgType } from "@/lib/db";

export interface FieldDef {
  id: string;
  label: string;
  required?: boolean;
}

export const LABELS: Record<OrgType, { group: string; sub: string; idLabel: string; person: string }> = {
  school: { group: "Class", sub: "Section", idLabel: "Roll number", person: "students" },
  office: { group: "Department", sub: "Team", idLabel: "Employee ID", person: "employees" },
};

export const FIELDS: Record<OrgType, FieldDef[]> = {
  school: [
    { id: "name", label: "Name", required: true },
    { id: "roll", label: "Roll number", required: true },
    { id: "photo", label: "Photo" },
    { id: "dob", label: "Date of birth" },
    { id: "gender", label: "Gender" },
    { id: "address", label: "Address" },
    { id: "bloodGroup", label: "Blood group" },
    { id: "parentName", label: "Parent name" },
    { id: "contact", label: "Contact number" },
    { id: "emergencyContact", label: "Emergency contact" },
  ],
  office: [
    { id: "name", label: "Name", required: true },
    { id: "employeeId", label: "Employee ID", required: true },
    { id: "photo", label: "Photo" },
    { id: "designation", label: "Designation" },
    { id: "bloodGroup", label: "Blood group" },
    { id: "contact", label: "Contact number" },
    { id: "emergencyContact", label: "Emergency contact" },
    { id: "address", label: "Address" },
    { id: "joinDate", label: "Joining date" },
  ],
};

const EXTRA_DEFAULTS: Record<OrgType, string[]> = {
  school: ["photo", "bloodGroup", "parentName", "contact"],
  office: ["photo", "designation", "bloodGroup", "contact"],
};

export function defaultFields(type: OrgType): string[] {
  return FIELDS[type]
    .filter((f) => f.required || EXTRA_DEFAULTS[type].includes(f.id))
    .map((f) => f.id);
}
