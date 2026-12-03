"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FileIcon, UploadIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import { uploadFile } from "@/lib/learn/client";
import { fileSize } from "@/lib/learn/labels";
import type { UploadRules } from "@/types/learn";

type Props = {
  /** the upload handler under /api/student: "assignments/12/submission" or "exams/3/answer" */
  path: string;
  rules: UploadRules;
  /** the button: "Submit answer", "Upload your work", "Replace your file" */
  label: string;
  /** a line under the box (e.g. "You can submit only once") */
  note?: string;
};

/** "PDF, DOCX up to 20 MB · ZIP up to 100 MB" */
function allowedText(formats: Record<string, number>): string {
  const bySize = new Map<number, string[]>();
  for (const [ext, mb] of Object.entries(formats)) bySize.set(mb, [...(bySize.get(mb) ?? []), ext.toUpperCase()]);
  return [...bySize.entries()]
    .sort(([a], [b]) => a - b)
    .map(([mb, exts]) => `${exts.join(", ")} up to ${mb} MB`)
    .join(" · ");
}

/**
 * Hands in one file (an assignment or an exam answer), with a progress bar and Cancel.
 * Checks the type and size first (the formats and limits come from Laravel's System > File types,
 * capped at 100 MB), so a wrong file is refused before it uploads.
 */
export function UploadBox({ path, rules, label, note }: Props) {
  const router = useRouter();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploaded, setUploaded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const formats = rules.formats;
  const extensions = Object.keys(formats);
  const accept = extensions.map((ext) => `.${ext}`).join(",");
  // a long list (many file types allowed) folds away behind a link
  const longList = extensions.length > 8;
  const busy = progress !== null;

  function check(chosen: File): string | null {
    const ext = chosen.name.includes(".") ? (chosen.name.split(".").pop() ?? "").toLowerCase() : "";
    const limit = formats[ext];
    if (!limit) {
      return longList ? "This type of file can't be uploaded. See the allowed file types above." : `This type of file can't be uploaded. Allowed: ${allowedText(formats)}.`;
    }
    if (chosen.size > limit * 1024 * 1024) {
      return `This file is larger than ${limit} MB, the limit for ${ext.toUpperCase()} files. Please make it smaller (for example, zip it) and try again.`;
    }
    if (chosen.size === 0) return "This file is empty.";
    return null;
  }

  function choose(chosen: File | null) {
    setUploaded(false);
    setFile(chosen);
    setProblem(chosen ? check(chosen) : null);
  }

  async function upload() {
    if (!file || problem || busy) return;
    setProgress(0);
    const result = await uploadFile(path, file, setProgress, (stop) => (cancel.current = stop));
    cancel.current = null;
    setProgress(null);

    if (result.ok) {
      setUploaded(true);
      setFile(null);
      if (input.current) input.current.value = "";
      router.refresh(); // shows the submission
      return;
    }
    if (!result.aborted) setProblem(result.message);
  }

  if (Object.keys(formats).length === 0) {
    return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">File uploads aren&apos;t set up yet. Please contact us to hand this in.</p>;
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) choose(e.dataTransfer.files[0] ?? null);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed p-5 text-center transition",
          dragging ? "border-brand-purple bg-soft" : "border-line bg-soft/40",
        )}
      >
        <input
          ref={input}
          type="file"
          accept={accept}
          className="sr-only"
          id={inputId}
          disabled={busy}
          onChange={(e) => choose(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div className="flex items-center justify-center gap-2 text-sm text-ink">
            <FileIcon className="size-5 shrink-0 text-brand-purple" />
            <span className="truncate font-medium">{file.name}</span>
            <span className="shrink-0 text-muted">({fileSize(file.size)})</span>
          </div>
        ) : (
          <UploadIcon className="mx-auto size-7 text-brand-purple" />
        )}
        <label
          htmlFor={inputId}
          className={cn("mt-3 inline-block cursor-pointer text-sm font-semibold text-brand hover:underline", busy && "pointer-events-none opacity-50")}
        >
          {file ? "Choose another file" : "Choose a file"}
        </label>
        <span className="hidden text-sm text-muted sm:inline"> or drop it here</span>
        {longList ? (
          <details className="mx-auto mt-2 max-w-xl text-xs text-muted">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              Files up to {Math.max(...Object.values(formats))} MB · <span className="underline">see the allowed file types</span>
            </summary>
            <p className="mt-2 leading-relaxed">{allowedText(formats)}</p>
          </details>
        ) : (
          <p className="mt-2 text-xs text-muted">{allowedText(formats)}</p>
        )}
      </div>

      {busy && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted">
            <span>Uploading...</span>
            <span>{Math.round((progress ?? 0) * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-soft">
            <div className="bg-brand-gradient h-full rounded-full transition-[width]" style={{ width: `${(progress ?? 0) * 100}%` }} />
          </div>
        </div>
      )}

      {problem && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {problem}
        </p>
      )}
      {uploaded && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          Uploaded. Your file is saved.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {busy ? (
          <Button variant="outline" size="sm" onClick={() => cancel.current?.()}>
            Cancel upload
          </Button>
        ) : (
          <Button size="sm" onClick={upload} disabled={!file || Boolean(problem)}>
            <UploadIcon className="size-4" /> {label}
          </Button>
        )}
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
    </div>
  );
}
