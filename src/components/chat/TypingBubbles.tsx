"use client";

import { MicIcon } from "@/components/ui/Icons";
import { useChat } from "@/lib/chat/store";
import { Face } from "./Face";

/** Moving dots for who is writing now, up to three people. The header says it in words, so screen readers skip this. */
export function TypingBubbles() {
  const { typists, groupId, messages } = useChat();
  return typists
    .filter((t) => t.groupId === groupId)
    .slice(0, 3)
    .map((t) => (
      <div key={t.id} aria-hidden data-typing className="mt-3 flex items-end gap-2">
        <Face src={messages.findLast((m) => m.sender?.id === t.id)?.sender?.avatar ?? null} name={t.name} className="size-8 text-xs" />
        <div className="rounded-2xl rounded-bl-sm border border-line bg-surface px-3 py-2">
          <p className="max-w-48 truncate text-xs font-semibold text-brand">{t.name}</p>
          <span className="flex h-5 items-center gap-1">
            {t.kind === "voice" && <MicIcon className="mr-1 size-4 animate-pulse text-red-600 motion-reduce:animate-none" />}
            {[0, 150, 300].map((delay) => (
              <span key={delay} className="size-2 animate-typing-dot rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
            ))}
          </span>
        </div>
      </div>
    ));
}
