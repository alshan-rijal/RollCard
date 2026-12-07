"use client";

import { ArrowDownWideNarrow, Filter, Grid2X2, List } from "lucide-react";
import type { BatchStatus } from "@/lib/db";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type SortMode = "recent" | "asc" | "desc" | "people";
export type ViewMode = "grid" | "list";

export const STATUS_LABELS: Record<BatchStatus, string> = {
  draft: "Draft",
  "photos-missing": "Photos missing",
  ready: "Ready",
  exported: "Exported",
};

const STATUS_ORDER: BatchStatus[] = ["draft", "photos-missing", "ready", "exported"];

interface Props {
  groupLabel: string;
  sort: SortMode;
  setSort: (s: SortMode) => void;
  filters: BatchStatus[];
  toggleFilter: (s: BatchStatus) => void;
  clearFilters: () => void;
  view: ViewMode;
  setView: (v: ViewMode) => void;
}

export function SectionsToolbar({
  groupLabel,
  sort,
  setSort,
  filters,
  toggleFilter,
  clearFilters,
  view,
  setView,
}: Props) {
  const sortLabels: Record<SortMode, string> = {
    recent: "Recent",
    asc: `${groupLabel} A-Z`,
    desc: `${groupLabel} Z-A`,
    people: "Most people",
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-1.5 text-muted-foreground">
            <ArrowDownWideNarrow className="size-4" />
            {sortLabels[sort]}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as SortMode)}>
            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
            {(Object.keys(sortLabels) as SortMode[]).map((value) => (
              <DropdownMenuRadioItem key={value} value={value}>
                {sortLabels[value]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={cn("gap-1.5 text-muted-foreground", filters.length > 0 && "bg-secondary")}
          >
            <Filter className="size-4" />
            Filter
            {filters.length > 0 && (
              <span className="ml-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {filters.length}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
            {STATUS_ORDER.map((s) => (
              <DropdownMenuCheckboxItem
                key={s}
                checked={filters.includes(s)}
                onCheckedChange={() => toggleFilter(s)}
                onSelect={(e) => e.preventDefault()}
              >
                {STATUS_LABELS[s]}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
          {filters.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={clearFilters}>Clear filters</DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn("ml-auto text-muted-foreground", view === "list" && "bg-secondary")}
        aria-label={view === "grid" ? "Use list view" : "Use grid view"}
        onClick={() => setView(view === "grid" ? "list" : "grid")}
      >
        {view === "grid" ? <List className="size-4" /> : <Grid2X2 className="size-4" />}
      </Button>
    </div>
  );
}
