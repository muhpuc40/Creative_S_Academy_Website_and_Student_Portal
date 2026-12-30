"use client";

import { useEffect, useState } from "react";
import { FileIcon, PlayIcon } from "@/components/ui/Icons";
import { fileUrl } from "@/lib/chat/client";
import { browseMessages, jumpTo, useChat } from "@/lib/chat/store";
import { fileSize, links, listTime, messageLine } from "@/lib/chat/text";
import { cn } from "@/lib/format";
import type { ChatMessage } from "@/types/chat";
import type { OpenDialog } from "./Conversation";
import { Panel, panelRow } from "./Panel";
import { VoiceMessage } from "./VoiceMessage";

type Kind = "media" | "files" | "links" | "voice" | "starred";
const TABS: [Kind, string][] = [
  ["media", "Media"],
  ["files", "Files"],
  ["links", "Links"],
  ["voice", "Voice"],
];

/** Everything sent in the group by kind, or the student's starred messages. */
export function FoundMessages({ starred, onBack, onClose, onDialog }: { starred: boolean; onBack: () => void; onClose: () => void; onDialog: OpenDialog }) {
  const { groupId, version } = useChat();
  const [kind, setKind] = useState<Kind>(starred ? "starred" : "media");
  const [found, setFound] = useState<{ kind: Kind; rows: ChatMessage[]; more: boolean; failed: boolean } | null>(null);
  const shown = found?.kind === kind ? found : null;

  useEffect(() => {
    let current = true;
    browseMessages(kind).then(
      (page) => current && setFound({ kind, rows: page.data, more: page.has_more, failed: false }),
      () => current && setFound({ kind, rows: [], more: false, failed: true }),
    );
    return () => {
      current = false;
    };
  }, [kind, version]);

  const more = async () => {
    if (!shown) return;
    const page = await browseMessages(kind, shown.rows.at(-1)?.id).catch(() => null);
    // not when another tab was opened meanwhile
    if (page) setFound((now) => (now === shown ? { kind, rows: [...shown.rows, ...page.data], more: page.has_more, failed: false } : now));
  };

  return (
    <Panel title={starred ? "Starred messages" : "Media, files and links"} back onClose={onBack}>
      {!starred && (
        <div role="tablist" className="flex shrink-0 border-b border-line">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={kind === key} onClick={() => setKind(key)} className={cn("flex-1 border-b-2 py-3 text-sm font-medium", kind === key ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink")}>
              {label}
            </button>
          ))}
        </div>
      )}

      {!shown && <p className="py-8 text-center text-xs text-muted">Loading…</p>}
      {shown && !shown.rows.length && <p className="px-5 py-10 text-center text-sm text-muted">{shown.failed ? "This couldn't be loaded. Please try again." : "Nothing here yet."}</p>}

      {kind === "media" ? (
        <div className="grid grid-cols-3 gap-0.5 sm:grid-cols-5 xl:grid-cols-3">
          {shown?.rows.map((m) => (
            <button key={m.id} type="button" onClick={() => onDialog("picture", m)} aria-label={`Open ${m.file?.name}`} className="relative aspect-square bg-soft">
              {m.type === "video" ? (
                <>
                  <video src={`${fileUrl(groupId ?? 0, m.id)}#t=0.1`} preload="metadata" muted className="size-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center bg-black/20 text-white">
                    <PlayIcon className="size-6" />
                  </span>
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- a private file behind a signed link
                <img src={fileUrl(groupId ?? 0, m.id)} alt="" loading="lazy" className="size-full object-cover" />
              )}
            </button>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {shown?.rows.map((m) => (
            <li key={m.id} className="px-5 py-3 text-sm">
              <p className="flex justify-between gap-2 text-xs text-muted">
                <span className="truncate font-semibold text-ink">{m.is_mine ? "You" : m.sender?.name}</span>
                <span className="shrink-0">{listTime(m.created_at)}</span>
              </p>
              {kind === "links" ? (
                links(m).map((link, i) => (
                  <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-brand hover:underline">
                    {link}
                  </a>
                ))
              ) : (
                <>
                  {m.type === "voice" && <VoiceMessage message={m} groupId={groupId ?? 0} />}
                  {m.type === "file" && m.file && (
                    <a href={fileUrl(groupId ?? 0, m.id, true)} className="mt-1 flex items-center gap-2 font-medium text-brand hover:underline">
                      <FileIcon className="size-4 shrink-0" />
                      <span className="truncate">{m.file.name}</span>
                      <span className="shrink-0 text-xs font-normal text-muted">{fileSize(m.file.size)}</span>
                    </a>
                  )}
                  {(m.body || (m.type !== "file" && m.type !== "voice")) && <p className="mt-1 line-clamp-3 break-words">{messageLine(m)}</p>}
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1280) onClose(); // it covers the messages
                  void jumpTo(m.id);
                }}
                className="mt-1 text-xs font-semibold text-brand hover:underline"
              >
                Show in chat
              </button>
            </li>
          ))}
        </ul>
      )}
      {shown?.more && (
        <button type="button" onClick={() => void more()} className={`${panelRow} justify-center font-semibold text-brand`}>
          Show more
        </button>
      )}
    </Panel>
  );
}
