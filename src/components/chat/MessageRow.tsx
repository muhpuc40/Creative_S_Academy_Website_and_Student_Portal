"use client";

import { memo } from "react";
import { ChevronDownIcon, FileIcon, ForwardIcon, PinIcon, StarIcon } from "@/components/ui/Icons";
import { fileUrl } from "@/lib/chat/client";
import { jumpTo } from "@/lib/chat/store";
import { clockTime, deletedText, fileSize, textParts } from "@/lib/chat/text";
import { cn } from "@/lib/format";
import type { ChatMessage } from "@/types/chat";
import type { OpenDialog } from "./Conversation";
import { Face } from "./Face";
import { VoiceMessage } from "./VoiceMessage";

type Props = {
  message: ChatMessage;
  groupId: number;
  /** the first of several from the same person: shows who it is */
  first: boolean;
  /** everyone has read it (own messages) */
  read: boolean;
  menuOpen: boolean;
  onMenu: (m: ChatMessage, button: DOMRect) => void;
  onDialog: OpenDialog;
};

/** One message. Only drawn again when it changes itself. */
export const MessageRow = memo(function MessageRow({ message: m, groupId, first, read, menuOpen, onMenu, onDialog }: Props) {
  const reacted = m.reactions.reduce((n, r) => n + r.people.length, 0);

  return (
    <div className={cn("group/row flex gap-2", m.is_mine ? "justify-end" : "justify-start", first ? "mt-3" : "mt-1")}>
      {!m.is_mine && <span className="w-8 shrink-0">{first && <Face src={m.sender?.avatar ?? null} name={m.sender?.name ?? ""} className="size-8 text-xs" />}</span>}

      <div className="min-w-0 max-w-[82%] sm:max-w-[75%]">
        <div className={cn("flex items-center gap-1", m.is_mine && "flex-row-reverse")}>
          <div
            data-bubble
            className={cn("min-w-0 overflow-hidden rounded-2xl border px-3 py-2 text-sm text-ink", m.is_mine ? "border-brand-purple/20 bg-[#ebdffc] dark:border-brand-purple/40 dark:bg-[#33215c]" : "border-line bg-surface")}
          >
            {!m.is_mine && first && <p className="text-xs font-semibold text-brand">{m.sender?.name}</p>}
            {m.is_forwarded && !m.deleted && (
              <p className="flex items-center gap-1 text-xs italic text-muted">
                <ForwardIcon className="size-3" /> Forwarded
              </p>
            )}

            {m.reply_to && (
              <button type="button" onClick={() => void jumpTo(m.reply_to!.id)} className="my-1 block w-full rounded-lg border-l-4 border-brand bg-black/5 px-2 py-1 text-left text-xs dark:bg-white/5">
                <span className="block truncate font-semibold text-brand">{m.reply_to.name}</span>
                <span className="line-clamp-2 break-words text-muted">{m.reply_to.deleted ? "This message was deleted" : m.reply_to.text}</span>
              </button>
            )}

            {m.file && <Attachment message={m} groupId={groupId} onDialog={onDialog} />}
            {m.deleted ? <p className="italic text-muted">{deletedText(m)}</p> : m.body && <Text message={m} />}

            <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-muted">
              {m.is_starred && <StarIcon className="size-3" aria-hidden={false} role="img" aria-label="Starred" />}
              {m.is_pinned && <PinIcon className="size-3" aria-hidden={false} role="img" aria-label="Pinned" />}
              {m.is_edited && <span>Edited</span>}
              <time dateTime={m.created_at}>{clockTime(m.created_at)}</time>
              {m.is_mine && !m.deleted && <Ticks read={read} />}
            </p>
          </div>

          <button
            type="button"
            aria-label="Message options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={(e) => onMenu(m, e.currentTarget.getBoundingClientRect())}
            className={cn("shrink-0 rounded-full p-1 text-muted hover:bg-soft hover:text-ink focus-visible:opacity-100 sm:group-hover/row:opacity-100", !menuOpen && "sm:opacity-0")}
          >
            <ChevronDownIcon className="size-4" />
          </button>
        </div>

        {reacted > 0 && (
          <div className={cn("relative z-10 -mt-1.5 flex px-2", m.is_mine && "justify-end")}>
            <button
              type="button"
              onClick={() => onDialog("reactions", m)}
              aria-label="See who reacted"
              className="flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-muted hover:bg-soft"
            >
              {m.reactions.slice(0, 4).map((r) => (
                <span key={r.emoji}>{r.emoji}</span>
              ))}
              {reacted > 1 && <span>{reacted}</span>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

/** One tick: sent. Two blue ones: read by everyone. */
function Ticks({ read }: { read: boolean }) {
  const label = read ? "Read by everyone" : "Sent";
  return (
    <span role="img" aria-label={label} title={label} className={read ? "text-sky-600 dark:text-sky-400" : undefined}>
      <svg viewBox="0 0 16 11" className="h-2.5 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={read ? "M1 6l3 3 6-7M7.5 8.5l.5.5 7-7" : "M4 6l3 3 6-7"} />
      </svg>
    </span>
  );
}

function Text({ message }: { message: ChatMessage }) {
  return (
    <p className="whitespace-pre-wrap break-words">
      {textParts(message).map((part, i) =>
        part.kind === "link" ? (
          <a key={i} href={part.text} target="_blank" rel="noopener noreferrer" className="break-all underline">
            {part.text}
          </a>
        ) : part.kind === "mention" ? (
          <span key={i} className="font-semibold text-brand">
            {part.text}
          </span>
        ) : (
          part.text
        ),
      )}
    </p>
  );
}

/** A picture, video, voice message or file. */
function Attachment({ message: m, groupId, onDialog }: { message: ChatMessage; groupId: number; onDialog: OpenDialog }) {
  const file = m.file!;
  const url = fileUrl(groupId, m.id);

  if (m.type === "image") {
    return (
      <button type="button" onClick={() => onDialog("picture", m)} className="-mx-1.5 my-1 block" aria-label={`Open ${file.name}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a private file behind a signed link */}
        <img src={url} alt={file.name} loading="lazy" className="h-56 w-64 max-w-full rounded-xl bg-soft object-cover" />
      </button>
    );
  }
  if (m.type === "video") return <video src={url} controls preload="metadata" className="-mx-1.5 my-1 h-56 w-72 max-w-[calc(100%+0.75rem)] rounded-xl bg-night" />;
  if (m.type === "voice") return <VoiceMessage message={m} groupId={groupId} />;
  return (
    <a href={fileUrl(groupId, m.id, true)} className="my-1 flex w-64 max-w-full items-center gap-3 rounded-xl bg-black/5 p-2.5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-brand">
        <FileIcon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{file.name}</span>
        <span className="block text-xs text-muted">{fileSize(file.size)}</span>
      </span>
    </a>
  );
}
