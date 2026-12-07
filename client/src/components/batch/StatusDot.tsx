import type { BatchStatus } from "@/lib/db";

const STATUS: Record<BatchStatus, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-stone-400" },
  "photos-missing": { label: "Photos missing", color: "bg-orange-500" },
  ready: { label: "Ready", color: "bg-green-600" },
  exported: { label: "Exported", color: "bg-ink dark:bg-brand" },
};

export function StatusDot({ status }: { status: BatchStatus }) {
  const s = STATUS[status];
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
