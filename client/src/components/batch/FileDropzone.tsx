"use client";

import * as React from "react";
import {
  CircleAlert,
  CloudUpload,
  File as FileGlyph,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  Lock,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface FileDropzoneProps {
  title: string;
  description?: string;
  /** Allowed extensions, lower case with a dot, e.g. [".xlsx", ".csv"] */
  accept: string[];
  acceptedLabel: string;
  maxFiles?: number;
  maxSizeMB?: number;
  submitLabel: string;
  onSubmit: (files: File[]) => void;
  className?: string;
}

interface Rejected {
  name: string;
  reason: string;
}

function extOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i).toLowerCase();
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`;
}

function Glyph({ name }: { name: string }) {
  const ext = extOf(name);
  const cls = "size-4 shrink-0";
  if ([".xlsx", ".xls", ".csv"].includes(ext)) return <FileSpreadsheet className={cls} />;
  if (ext === ".zip") return <FileArchive className={cls} />;
  if ([".jpg", ".jpeg", ".png", ".webp"].includes(ext)) return <FileImage className={cls} />;
  return <FileGlyph className={cls} />;
}

export function FileDropzone({
  title,
  description,
  accept,
  acceptedLabel,
  maxFiles = 1,
  maxSizeMB = 25,
  submitLabel,
  onSubmit,
  className,
}: FileDropzoneProps) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [rejected, setRejected] = React.useState<Rejected[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepth = React.useRef(0);

  const single = maxFiles === 1;
  const showDropZone = single ? files.length === 0 : files.length < maxFiles;
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  function addFiles(list: FileList | File[]) {
    const bad: Rejected[] = [];
    const ok: File[] = [];

    for (const f of Array.from(list)) {
      if (!accept.includes(extOf(f.name))) {
        bad.push({ name: f.name, reason: `Not a ${accept.join(" or ")} file` });
      } else if (f.size > maxSizeMB * 1024 * 1024) {
        bad.push({ name: f.name, reason: `Larger than ${maxSizeMB} MB` });
      } else if (files.some((x) => x.name === f.name && x.size === f.size)) {
        bad.push({ name: f.name, reason: "Already added" });
      } else {
        ok.push(f);
      }
    }

    if (single) {
      if (ok.length > 0) setFiles([ok[0]]);
    } else {
      const room = maxFiles - files.length;
      ok.slice(room).forEach((f) => bad.push({ name: f.name, reason: `Limit is ${maxFiles} files` }));
      setFiles([...files, ...ok.slice(0, room)]);
    }
    setRejected(bad);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setRejected([]);
  }

  function clearAll() {
    setFiles([]);
    setRejected([]);
  }

  function onDragEnter(e: React.DragEvent) {
    e.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }
  function onDragLeave(e: React.DragEvent) {
    e.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setDragging(false);
    }
  }
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }

  return (
    <Card className={cn("w-full max-w-xl gap-5 shadow-none ring-0", className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold tracking-tight">{title}</h2>
            {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {!single && files.length > 0 && (
            <Badge variant="secondary" className="shrink-0 tabular-nums">
              {files.length} / {maxFiles}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {showDropZone && (
          <button
            type="button"
            aria-label={`Drag and drop, or click to choose. ${acceptedLabel}`}
            onClick={() => inputRef.current?.click()}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className={cn(
              "flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              dragging
                ? "border-brand bg-secondary"
                : "border-input bg-secondary hover:border-muted-foreground/50",
            )}
          >
            <span className="flex size-11 items-center justify-center rounded-xl border bg-background">
              <CloudUpload className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col items-center gap-1 text-center">
              <span className="text-sm font-semibold">
                {dragging ? "Release to add" : "Drag and drop, or click to choose"}
              </span>
              <span className="text-xs text-muted-foreground">{acceptedLabel}</span>
            </span>
          </button>
        )}

        {rejected.length > 0 && (
          <ul role="alert" className="flex flex-col gap-1.5 text-sm text-destructive">
            {rejected.map((r, i) => (
              <li key={`${r.name}-${i}`} className="flex items-start gap-2">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-semibold">{r.name}</span>: {r.reason}
                </span>
              </li>
            ))}
          </ul>
        )}

        {files.length > 0 && (
          <ul className="flex flex-col gap-2">
            {files.map((f, i) => (
              <li
                key={`${f.name}-${f.size}`}
                className="flex items-center gap-3 rounded-lg border px-3 py-2.5"
              >
                <Glyph name={f.name} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{f.name}</span>
                  <span className="text-xs text-muted-foreground">{formatBytes(f.size)}</span>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => removeFile(i)}
                  className="-mr-1 flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {!single && files.length > 1 && (
          <p className="text-xs text-muted-foreground">
            {files.length} files · {formatBytes(totalSize)} total
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3" aria-hidden="true" />
          Stays on this device
        </span>
        <div className="flex items-center gap-2">
          {files.length > 0 && (
            <Button variant="outline" onClick={clearAll}>
              Clear
            </Button>
          )}
          <Button disabled={files.length === 0} onClick={() => onSubmit(files)}>
            {submitLabel}
          </Button>
        </div>
      </CardFooter>

      <input
        ref={inputRef}
        type="file"
        accept={accept.join(",")}
        multiple={!single}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          if (e.target.files?.length) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </Card>
  );
}
