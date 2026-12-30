"use client";

import { cancelUpload, retryUpload, uploadName, type Upload } from "@/lib/chat/store";
import { cn } from "@/lib/format";

/** A file on its way to the group. */
export function UploadRow({ upload: u }: { upload: Upload }) {
  return (
    <div className="mt-3 flex justify-end">
      <div className="w-64 max-w-[82%] rounded-2xl border border-brand-purple/20 bg-[#ebdffc] px-3 py-2.5 text-sm text-ink dark:border-brand-purple/40 dark:bg-[#33215c]">
        {/* eslint-disable-next-line @next/next/no-img-element -- a file of this browser */}
        {u.preview && <img src={u.preview} alt="" className="mb-2 h-32 w-full rounded-lg object-cover opacity-70" />}
        <p className="truncate font-medium">{uploadName(u)}</p>
        <div role="progressbar" aria-label={`Sending ${uploadName(u)}`} aria-valuenow={u.percent} className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <div className={cn("h-full rounded-full transition-[width]", u.error ? "bg-red-600" : "bg-brand-gradient")} style={{ width: `${u.percent}%` }} />
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
          <span className={u.error ? "text-red-700" : "text-muted"}>{u.error || (u.percent >= 99 ? "Almost done…" : u.percent ? `Sending ${u.percent}%` : "Waiting…")}</span>
          <span className="flex shrink-0 gap-3 font-semibold">
            {u.error && (
              <button type="button" onClick={() => retryUpload(u.key)} className="text-brand hover:underline">
                Try again
              </button>
            )}
            <button type="button" onClick={() => cancelUpload(u.key)} className="text-muted hover:underline">
              Cancel
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
