"use client";

import { useRef } from "react";
import { CloseIcon, FileIcon, UploadIcon } from "@/components/ui/Icons";
import { FILE_ACCEPT, fileProblem, fileSize, MAX_FILES } from "@/lib/support/files";

type Props = {
  files: File[];
  onChange: (files: File[]) => void;
  /** a file was refused (wrong type, too big, too many); null clears it */
  onProblem: (problem: string | null) => void;
  disabled?: boolean;
};

/** "Attach files" + the chosen files as chips (each can be removed). Up to 3: JPG, PNG, WEBP, PDF, 5 MB each. */
export function FilePicker({ files, onChange, onProblem, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    if (input.current) input.current.value = ""; // the same file can be picked again after removing it
    const problem = picked.map(fileProblem).find(Boolean) ?? null;
    const next = [...files, ...picked.filter((f) => !fileProblem(f))];
    if (next.length > MAX_FILES) onProblem(`You can attach up to ${MAX_FILES} files.`);
    else onProblem(problem);
    onChange(next.slice(0, MAX_FILES));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <label
          className={`inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink transition ${
            disabled || files.length >= MAX_FILES ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-brand hover:text-brand"
          }`}
        >
          <UploadIcon className="size-4" /> Attach files
          <input
            ref={input}
            type="file"
            multiple
            accept={FILE_ACCEPT}
            className="sr-only"
            disabled={disabled || files.length >= MAX_FILES}
            onChange={(e) => add(e.target.files)}
          />
        </label>
        <span className="text-xs text-muted">Up to {MAX_FILES}: JPG, PNG, WEBP or PDF, 5 MB each</span>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex max-w-full items-center gap-2 rounded-lg bg-soft py-1.5 pl-3 pr-1.5 text-xs text-ink">
              <FileIcon className="size-4 shrink-0 text-brand" />
              <span className="min-w-0 truncate">{file.name}</span>
              <span className="shrink-0 text-muted">{fileSize(file.size)}</span>
              <button
                type="button"
                onClick={() => {
                  onProblem(null);
                  onChange(files.filter((_, j) => j !== i));
                }}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                className="grid size-6 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
              >
                <CloseIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
