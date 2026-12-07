import { FIELDS } from "@/lib/fields";
import type { Project } from "@/lib/db";

function slug(s: string): string {
  return s.replace(/[\\/:*?"<>|]+/g, "-").trim() || "rollcard";
}

/**
 * Build and download the Excel template for a project: one header row with the
 * chosen fields (roll / employee ID first, photo excluded) and two example rows.
 */
export async function downloadSampleExcel(project: Project): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const idField = project.orgType === "school" ? "roll" : "employeeId";

  const columns = FIELDS[project.orgType]
    .filter((f) => f.id !== "photo" && project.fields.includes(f.id))
    .sort((a, b) => (a.id === idField ? -1 : b.id === idField ? 1 : 0));

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("People");
  ws.columns = columns.map((f) => ({
    header: f.label,
    key: f.id,
    width: Math.max(f.label.length + 4, 14),
  }));
  ws.getRow(1).font = { bold: true };

  const sample = project.orgType === "school"
    ? [{ name: "Sita Rai", roll: 1 }, { name: "Ram Sharma", roll: 2 }]
    : [{ name: "Bina Thapa", employeeId: 1 }, { name: "Hari Gurung", employeeId: 2 }];
  for (const row of sample) {
    ws.addRow(row);
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(project.name)} - sample.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
