"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { goToBottom, loadOlder, setAtBottom, useChat } from "@/lib/chat/store";
import { dayName, startsDay, startsRow } from "@/lib/chat/text";
import type { ChatMessage } from "@/types/chat";
import type { OpenDialog } from "./Conversation";
import { MessageMenu, type OpenMenu } from "./MessageMenu";
import { MessageRow } from "./MessageRow";
import { TypingBubbles } from "./TypingBubbles";
import { UploadRow } from "./UploadRow";

/** The messages, newest at the bottom. Older ones load while scrolling up, without moving what is on the screen. */
export function MessageList({ onDialog }: { onDialog: OpenDialog }) {
  const { groupId, detail, messages, loading, loadingOlder, atBottom, unseen, toBottom, jump, uploads, settings } = useChat();
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const before = useRef({ first: 0, height: 0 }); // how it was before the messages changed
  const stuck = useRef(true); // at the bottom: stays there when something grows

  const firstId = messages[0]?.id ?? 0;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const { first, height } = before.current;
    if (first && firstId && firstId < first) el.scrollTop += el.scrollHeight - height; // older ones came in above
    before.current = { first: firstId, height: el.scrollHeight };
  }, [firstId]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    stuck.current = true;
    el.scrollTop = el.scrollHeight;
  }, [toBottom]);

  useLayoutEffect(() => {
    const el = box.current;
    const row = jump && el?.querySelector<HTMLElement>(`[data-message="${jump.id}"]`);
    if (!el || !row) return;
    stuck.current = false;
    el.scrollTop += row.getBoundingClientRect().top - el.getBoundingClientRect().top - (el.clientHeight - row.offsetHeight) / 2;
    row.querySelector("[data-bubble]")?.animate([{ boxShadow: "0 0 0 3px var(--color-brand)" }, { boxShadow: "0 0 0 3px transparent" }], { duration: 1600, easing: "ease-in" });
  }, [jump]);

  // pictures load, the text box grows, the keyboard opens: stay at the newest message
  useEffect(() => {
    const el = box.current;
    if (!el || !content.current) return;
    const resize = new ResizeObserver(() => {
      if (stuck.current) el.scrollTop = el.scrollHeight;
      before.current.height = el.scrollHeight;
    });
    resize.observe(el);
    resize.observe(content.current);
    return () => resize.disconnect();
  }, []);

  const onScroll = () => {
    const el = box.current;
    if (!el) return;
    stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    setAtBottom(stuck.current);
    setMenu(null);
    if (el.scrollTop < 80) void loadOlder();
  };

  const openMenu = useCallback((message: ChatMessage, button: DOMRect) => setMenu({ message, button }), []);
  const closeMenu = useCallback(() => setMenu(null), []);

  return (
    <div className="relative min-h-0 flex-1 bg-page">
      <div ref={box} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain px-3 py-4 [overflow-anchor:none] sm:px-6">
        <div ref={content} role="log" aria-label="Messages">
          {(loading || loadingOlder) && <p className="py-2 text-center text-xs text-muted">Loading…</p>}
          {!loading && detail && !messages.length && <p className="py-10 text-center text-sm text-muted">No messages yet. Say hello!</p>}

          {messages.map((m, i) => (
            <div key={m.id} data-message={m.id}>
              {startsDay(messages, i) && (
                <p className="my-4 text-center">
                  <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">{dayName(m.created_at)}</span>
                </p>
              )}
              {m.type === "system" ? (
                <p className="my-2 px-6 text-center text-xs text-muted">{m.body}</p>
              ) : (
                <MessageRow message={m} groupId={groupId ?? 0} first={startsRow(messages, i)} read={m.is_mine && settings.show_read && detail?.read_up_to != null && m.id <= detail.read_up_to} menuOpen={menu?.message.id === m.id} onMenu={openMenu} onDialog={onDialog} />
              )}
            </div>
          ))}

          {uploads
            .filter((u) => u.groupId === groupId)
            .map((u) => (
              <UploadRow key={u.key} upload={u} />
            ))}
          <TypingBubbles />
        </div>
      </div>

      {!atBottom && (
        <button type="button" onClick={goToBottom} aria-label="Go to the newest message" className="absolute bottom-4 right-4 flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-2 text-xs font-semibold text-brand shadow-md hover:bg-soft">
          {unseen > 0 && <span>{unseen}</span>}
          <ChevronDownIcon className="size-4" />
        </button>
      )}

      {menu && <MessageMenu key={menu.message.id} menu={menu} area={box} onClose={closeMenu} onDialog={onDialog} />}
    </div>
  );
}
