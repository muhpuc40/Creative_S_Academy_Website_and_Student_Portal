"use client";

import { EMOJI } from "@/lib/chat/emoji";
import { react, useChat } from "@/lib/chat/store";
import type { ChatMessage } from "@/types/chat";
import { Dialog } from "./Dialog";

export function EmojiGrid({ onChoose }: { onChoose: (emoji: string) => void }) {
  return (
    <div className="grid grid-cols-8 gap-1">
      {EMOJI.map((emoji) => (
        <button key={emoji} type="button" onClick={() => onChoose(emoji)} className="grid aspect-square place-items-center rounded-lg text-2xl hover:bg-soft focus-visible:outline-2 focus-visible:outline-brand">
          {emoji}
        </button>
      ))}
    </div>
  );
}

/** More emoji to react with. */
export function ReactDialog({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  return (
    <Dialog title="React" onClose={onClose}>
      <EmojiGrid
        onChoose={(emoji) => {
          onClose();
          void react(message, emoji);
        }}
      />
    </Dialog>
  );
}

/** Who reacted with what. Pressing your own takes it back. */
export function ReactionsDialog({ messageId, onClose }: { messageId: number; onClose: () => void }) {
  const { messages, detail } = useChat();
  const message = messages.find((m) => m.id === messageId);
  if (!message?.reactions.length) return null;

  return (
    <Dialog title="Reactions" onClose={onClose}>
      <ul className="-mx-2">
        {message.reactions.flatMap((r) =>
          r.people.map((p, i) => {
            const me = p.id !== null && p.id === detail?.my_member_id;
            return (
              <li key={`${r.emoji}-${p.id ?? `left-${i}`}`}>
                <button type="button" disabled={!me} onClick={() => void react(message, r.emoji)} className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left text-sm enabled:hover:bg-soft">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{me ? "You" : p.name}</span>
                    {me && <span className="block text-xs text-muted">Press to remove</span>}
                  </span>
                  <span className="text-xl">{r.emoji}</span>
                </button>
              </li>
            );
          }),
        )}
      </ul>
    </Dialog>
  );
}
