"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, FileSearch } from "lucide-react";
import { db, getActiveProject, type Batch } from "@/lib/db";
import { StatusDot } from "@/components/batch/StatusDot";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STEPS = ["Fields", "Excel", "Photos", "Review", "Export"];

function BatchInner() {
  const params = useSearchParams();
  const raw = params.get("id");
  const id = raw && /^\d+$/.test(raw) ? Number(raw) : null;

  const batch = useLiveQuery(
    async (): Promise<Batch | null> => (id != null ? (await db.batches.get(id)) ?? null : null),
    [id],
  );
  const project = useLiveQuery(() => getActiveProject(), []);

  if (batch === undefined || project === undefined) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-4 h-4 w-40" />
        <Skeleton className="mt-8 h-24 w-full" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 px-4 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary">
          <FileSearch className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold">Section not found</h1>
        <p className="max-w-md text-muted-foreground">
          This section doesn&apos;t exist on this device, or the link is out of date.
        </p>
        <Button asChild className="mt-2">
          <Link href="/dashboard/sections">
            <ArrowLeft className="size-4" />
            Back to sections
          </Link>
        </Button>
      </div>
    );
  }

  const title = project ? `${project.groupLabel} ${batch.group} - ${batch.sub}` : `Section ${batch.group}-${batch.sub}`;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Sections", href: "/dashboard/sections" },
          { label: title },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <StatusDot status={batch.status} />
        </div>
        <p className="mt-1 font-mono text-sm text-muted-foreground">
          {batch.group}-{batch.sub}-xx
        </p>

        <ol className="mt-8 flex flex-wrap gap-2">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm text-muted-foreground"
            >
              <span className="flex size-5 items-center justify-center rounded-full border text-xs">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="mt-8 rounded-2xl border border-dashed p-6">
          <p className="font-medium">Next to build</p>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Excel import, photo matching, the review list and PDF export will land here. For now this
            is a preview of the section you opened.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function BatchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
          <Skeleton className="h-8 w-56" />
        </div>
      }
    >
      <BatchInner />
    </Suspense>
  );
}
