"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FileIcon, UploadIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import { handIn, uploadInPieces, type UploadFor } from "@/lib/learn/client";
import { fileSize } from "@/lib/learn/labels";
import type { UploadRules } from "@/types/learn";

type Props = {
  /** the assignment or exam the file is for */
  target: UploadFor;
  /** where it is handed in, under /api/student: "assignments/12/submission" or "exams/3/answer" */
  submitPath: string;
  rules: UploadRules;
  /** the button: "Submit answer", "Upload", "Upload new file" */
  label: string;
  /** a line beside the button (e.g. "You can submit only once") */
  note?: string;
};

type Stage = "idle" | "uploading" | "joining" | "handing-in";

/** 20 -> "20 MB", 2048 -> "2 GB" */
function sizeText(mb: number): string {
  return mb >= 1024 && mb % 1024 === 0 ? `${mb / 1024} GB` : `${mb} MB`;
}

/** "PDF, DOCX up to 20 MB · ZIP up to 500 MB" */
function allowedText(formats: Record<string, number>): string {
  const bySize = new Map<number, string[]>();
  for (const [ext, mb] of Object.entries(formats)) bySize.set(mb, [...(bySize.get(mb) ?? []), ext.toUpperCase()]);
  return [...bySize.entries()]
    .sort(([a], [b]) => a - b)
    .map(([mb, exts]) => `${exts.join(", ")} up to ${sizeText(mb)}`)
    .join(" · ");
}

/**
 * Hands in one file (an assignment or an exam answer). The file goes up in pieces, so a big file
 * is fine and a dropped connection doesn't start it over: choosing the same file again carries on.
 * The type and size are checked first (System > File types, from the API), so a wrong file is
 * refused before anything is sent.
 */
export function UploadBox({ target, submitPath, rules, label, note }: Props) {
  const router = useRouter();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const stopper = useRef<AbortController | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [progress, setProgress] = useState(0);
  const [stopped, setStopped] = useState(false); // an attempt stopped part-way: the button continues it
  const [handedIn, setHandedIn] = useState(false);
  const [dragging, setDragging] = useState(false);

  const formats = rules.formats;
  const extensions = Object.keys(formats);
  const accept = extensions.map((ext) => `.${ext}`).join(",");
  // a long list (many file types allowed) folds away behind a link
  const longList = extensions.length > 8;
  const busy = stage !== "idle";

  function check(chosen: File): string | null {
    const ext = chosen.name.includes(".") ? (chosen.name.split(".").pop() ?? "").toLowerCase() : "";
    const limit = formats[ext];
    if (!limit) {
      return longList ? "This type of file can't be uploaded. See the allowed file types above." : `This type of file can't be uploaded. Allowed: ${allowedText(formats)}.`;
    }
    if (chosen.size > limit * 1024 * 1024) {
      return `This file is larger than ${sizeText(limit)}, the limit for ${ext.toUpperCase()} files. Please make it smaller and try again.`;
    }
    if (chosen.size === 0) return "This file is empty.";
    return null;
  }

  function choose(chosen: File | null) {
    setHandedIn(false);
    setStopped(false);
    setFile(chosen);
    setProblem(chosen ? check(chosen) : null);
  }

  async function upload() {
    // a stopped attempt's message (cancelled, connection lost) doesn't block continuing it;
    // a problem with the file itself (wrong type, too big) does
    if (!file || busy || (problem && !stopped)) return;
    const controller = new AbortController();
    stopper.current = controller;
    setProblem(null);
    setProgress(0);

    const sent = await uploadInPieces(file, target, {
      onProgress: setProgress,
      onPhase: (phase) => setStage(phase),
      signal: controller.signal,
    });
    stopper.current = null;

    if (!sent.ok) {
      setStage("idle");
      setStopped(true);
      setProblem(sent.aborted ? "Upload cancelled. Press Continue upload (or choose the same file again) to carry on where it stopped." : sent.message);
      return;
    }

    setStage("handing-in");
    const result = await handIn(submitPath, sent.uploadId);
    setStage("idle");
    if (!result.ok) {
      setStopped(false);
      setProblem(result.message);
      return;
    }

    setHandedIn(true);
    setStopped(false);
    setFile(null);
    if (input.current) input.current.value = "";
    router.refresh(); // shows the submission
  }

  if (extensions.length === 0) {
    return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">File uploads aren&apos;t set up yet. Please contact us to hand this in.</p>;
  }

  const percent = Math.round(progress * 100);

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
              Files up to {sizeText(rules.max_mb)} · <span className="underline">see the allowed file types</span>
            </summary>
            <p className="mt-2 leading-relaxed">{allowedText(formats)}</p>
          </details>
        ) : (
          <p className="mt-2 text-xs text-muted">{allowedText(formats)}</p>
        )}
      </div>

      {busy && (
        <div className="space-y-1.5" role="status">
          <div className="flex justify-between text-xs text-muted">
            <span>{stage === "uploading" ? "Uploading..." : stage === "joining" ? "Finishing the file..." : "Handing in..."}</span>
            {stage === "uploading" && <span>{percent}%</span>}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-soft">
            <div
              className={cn("bg-brand-gradient h-full rounded-full transition-[width]", stage !== "uploading" && "animate-pulse")}
              style={{ width: `${stage === "uploading" ? percent : 100}%` }}
            />
          </div>
        </div>
      )}

      {problem && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {problem}
        </p>
      )}
      {handedIn && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          Handed in. Your file is saved.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {stage === "uploading" ? (
          <Button variant="outline" size="sm" onClick={() => stopper.current?.abort()}>
            Cancel upload
          </Button>
        ) : (
          <Button size="sm" onClick={upload} disabled={!file || busy || Boolean(problem && !stopped)}>
            <UploadIcon className="size-4" /> {stopped && file ? "Continue upload" : label}
          </Button>
        )}
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
    </div>
  );
}
