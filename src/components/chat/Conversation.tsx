"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeftIcon, CloseIcon, InfoIcon, PinIcon, SearchIcon } from "@/components/ui/Icons";
import { attach, clearError, closeGroup, nextPinned, useChat } from "@/lib/chat/store";
import { messageLine, typingText } from "@/lib/chat/text";
import { cn } from "@/lib/format";
import type { ChatMessage } from "@/types/chat";
import { Composer } from "./Composer";
import { DeleteDialog } from "./DeleteDialog";
import { Face } from "./Face";
import { ForwardDialog } from "./ForwardDialog";
import { members } from "./GroupInfo";
import { GroupPanel } from "./GroupPanel";
import { MessageInfoDialog } from "./MessageInfoDialog";
import { MessageList } from "./MessageList";
import { PictureViewer } from "./PictureViewer";
import { ReactDialog, ReactionsDialog } from "./Reactions";
import { SearchPanel } from "./SearchPanel";

/** A window about one message. */
export type MessageDialog = "delete" | "forward" | "react" | "reactions" | "picture" | "info";
export type OpenDialog = (kind: MessageDialog, message: ChatMessage) => void;

/** The open group: its name, the pinned messages, the messages and the text box. */
export function Conversation() {
  const { groups, groupId, detail, connected, pinned, pinnedAt, loading, editing, error, settings, online, typists } = useChat();
  const [dialog, setDialog] = useState<{ kind: MessageDialog; message: ChatMessage } | null>(null);
  const [panel, setPanel] = useState<"search" | "info" | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0); // entering a child counts as leaving its parent
  const openDialog = useCallback<OpenDialog>((kind, message) => setDialog({ kind, message }), []);
  const closeDialog = useCallback(() => setDialog(null), []);
  const closePanel = useCallback(() => setPanel(null), []);
  const toggle = (which: "search" | "info") => setPanel(panel === which ? null : which);
  const group = detail ?? groups?.find((g) => g.id === groupId);
  const pinnedNow = pinned[pinnedAt];
  const typing = typingText(typists, groupId);
  const active = settings.show_active ? (online[groupId ?? 0] ?? []).length : 0;

  const drag = (step: number) => (e: React.DragEvent) => {
    if (!detail?.can.send || !e.dataTransfer.types.includes("Files")) return;
    dragDepth.current = Math.max(0, dragDepth.current + step);
    setDragging(dragDepth.current > 0);
  };

  return (
    <div className="relative flex min-w-0 flex-1">
      <section
        aria-label="Conversation"
        className="relative flex min-w-0 flex-1 flex-col"
        onDragEnter={drag(1)}
        onDragLeave={drag(-1)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          if (detail?.can.send) void attach([...e.dataTransfer.files]);
        }}
      >
        {dragging && <div className="pointer-events-none absolute inset-2 z-30 grid place-items-center rounded-2xl border-2 border-dashed border-brand bg-surface/90 text-sm font-semibold text-brand">Drop files to send them</div>}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-3 sm:px-4">
          <button type="button" onClick={() => closeGroup()} aria-label="Back to the groups" className="grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink md:hidden">
            <ChevronLeftIcon />
          </button>
          <button type="button" onClick={() => setPanel("info")} title="Group info" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-brand">
            <Face src={group?.picture ?? null} name={group?.name ?? ""} className="size-10 text-sm" />
            <span className="min-w-0">
              <span className="block truncate font-heading text-sm font-semibold text-ink">{group?.name ?? ""}</span>
              <span aria-live="polite" className={cn("block truncate text-xs", typing ? "font-medium text-emerald-600" : "text-muted")}>
                {typing || (detail ? members(detail.members_count) + (active > 1 ? `, ${active} online` : "") : " ")}
              </span>
            </span>
          </button>
          {!connected && !loading && (
            <span className="shrink-0 text-xs text-muted" title="New messages still come, every few seconds">
              Not live
            </span>
          )}
          <button type="button" onClick={() => toggle("search")} aria-label="Search messages" aria-expanded={panel === "search"} title="Search messages" className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
            <SearchIcon />
          </button>
          <button type="button" onClick={() => toggle("info")} aria-label="Group info" aria-expanded={panel === "info"} title="Group info" className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
            <InfoIcon />
          </button>
        </header>

        {pinnedNow && (
          <button type="button" onClick={nextPinned} className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-2 text-left text-xs hover:bg-soft">
            <PinIcon className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1 truncate text-muted">
              <span className="font-semibold text-ink">{pinnedNow.sender?.name}</span> {messageLine(pinnedNow)}
            </span>
            {pinned.length > 1 && (
              <span className="shrink-0 text-muted">
                {pinnedAt + 1} of {pinned.length}
              </span>
            )}
          </button>
        )}

        <MessageList onDialog={openDialog} />

        {error && (
          <p role="alert" className="flex shrink-0 items-center justify-between gap-3 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
            <button type="button" onClick={clearError} aria-label="Close">
              <CloseIcon className="size-4" />
            </button>
          </p>
        )}

        {detail && (
          <footer className="relative shrink-0 border-t border-line p-3">
            {detail.can.send ? <Composer key={editing?.id ?? 0} /> : <p className="py-2 text-center text-sm text-muted">Only group admins can send messages in this group.</p>}
          </footer>
        )}

        {dialog?.kind === "delete" && <DeleteDialog message={dialog.message} onClose={closeDialog} />}
        {dialog?.kind === "forward" && <ForwardDialog message={dialog.message} onClose={closeDialog} />}
        {dialog?.kind === "react" && <ReactDialog message={dialog.message} onClose={closeDialog} />}
        {dialog?.kind === "reactions" && <ReactionsDialog messageId={dialog.message.id} onClose={closeDialog} />}
        {dialog?.kind === "picture" && <PictureViewer message={dialog.message} groupId={groupId ?? 0} onClose={closeDialog} />}
        {dialog?.kind === "info" && <MessageInfoDialog message={dialog.message} onClose={closeDialog} />}
      </section>
      {panel === "search" && <SearchPanel onClose={closePanel} />}
      {panel === "info" && <GroupPanel onClose={closePanel} onDialog={openDialog} />}
    </div>
  );
}
