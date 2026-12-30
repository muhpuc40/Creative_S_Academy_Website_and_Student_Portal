"use client";

import { createPortal } from "react-dom";
import { CloseIcon, DownloadIcon } from "@/components/ui/Icons";
import { useOverlay } from "@/hooks/useOverlay";
import { fileUrl } from "@/lib/chat/client";
import { listTime } from "@/lib/chat/text";
import type { ChatMessage } from "@/types/chat";
import { panelElement } from "./Dialog";

const button = "grid size-10 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white";

/** A picture or video, as large as the screen. */
export function PictureViewer({ message: m, groupId, onClose }: { message: ChatMessage; groupId: number; onClose: () => void }) {
  useOverlay(true, onClose);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={m.type === "video" ? "Video" : "Picture"} className="fixed inset-0 z-[70] flex flex-col bg-[#0b0914]/95 text-white">
      <div className="flex items-center gap-2 p-3">
        <p className="min-w-0 flex-1 truncate px-1 text-sm">
          <span className="font-semibold">{m.is_mine ? "You" : m.sender?.name}</span> <span className="text-white/70">{listTime(m.created_at)}</span>
        </p>
        <a href={fileUrl(groupId, m.id, true)} aria-label="Download" title="Download" className={button}>
          <DownloadIcon />
        </a>
        <button type="button" autoFocus onClick={onClose} aria-label="Close" className={button}>
          <CloseIcon />
        </button>
      </div>
      <div className="grid min-h-0 flex-1 place-items-center p-3" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {m.type === "video" ? (
          <video src={fileUrl(groupId, m.id)} controls autoPlay className="max-h-full max-w-full" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- a private file behind a signed link
          <img src={fileUrl(groupId, m.id)} alt={m.file?.name ?? ""} className="max-h-full max-w-full object-contain" />
        )}
      </div>
      {m.body && <p className="mx-auto max-w-2xl px-4 pb-5 text-center text-sm">{m.body}</p>}
    </div>,
    panelElement(),
  );
}
