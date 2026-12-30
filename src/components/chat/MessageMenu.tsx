"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { fileUrl } from "@/lib/chat/client";
import { PlusIcon } from "@/components/ui/Icons";
import { QUICK_EMOJI } from "@/lib/chat/emoji";
import { canEdit, edit, myReaction, pin, react, reply, star, useChat } from "@/lib/chat/store";
import { cn } from "@/lib/format";
import type { ChatMessage } from "@/types/chat";
import type { OpenDialog } from "./Conversation";

export type OpenMenu = { message: ChatMessage; button: DOMRect };

type Props = {
  menu: OpenMenu;
  /** the messages: the menu always stays inside them */
  area: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onDialog: OpenDialog;
};

const item = "block w-full px-4 py-1.5 text-left hover:bg-soft focus-visible:bg-soft focus-visible:outline-none sm:py-1";

/** What can be done with one message. */
export function MessageMenu({ menu, area, onClose, onDialog }: Props) {
  const { groupId, detail, settings } = useChat();
  const root = useRef<HTMLDivElement>(null);
  const { message: m, button } = menu;

  // 8px from the edges of the messages: under the button, else above it, else where it fits
  useLayoutEffect(() => {
    const el = root.current;
    const box = area.current?.getBoundingClientRect();
    if (!el || !box) return;
    const within = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
    const maxHeight = box.height - 16;
    const height = Math.min(el.offsetHeight, maxHeight);
    const lowest = box.bottom - 8 - height;
    const under = button.bottom + 4;
    el.style.maxHeight = `${maxHeight}px`;
    el.style.top = `${within(under <= lowest ? under : button.top - 4 - height, box.top + 8, lowest)}px`;
    el.style.left = `${within(m.is_mine ? button.right - el.offsetWidth : button.left, box.left + 8, box.right - 8 - el.offsetWidth)}px`;
    el.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
  }, [area, button, m]);

  useEffect(() => {
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && onClose();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const items = [...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      items.at((at + (e.key === "ArrowDown" ? 1 : -1)) % items.length)?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  const choose = (action: () => unknown) => () => {
    onClose();
    void action();
  };

  return (
    <div ref={root} role="menu" aria-label="Message options" className="fixed z-20 w-64 overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface py-1 text-sm text-ink shadow-lg">
      {!m.deleted && (
        <>
          <div className="mb-1 flex items-center justify-between border-b border-line px-2 pb-1">
            {QUICK_EMOJI.map((emoji) => (
              <button key={emoji} type="button" onClick={choose(() => react(m, emoji))} aria-label={`React with ${emoji}`} aria-pressed={myReaction(m) === emoji} className={cn("grid size-9 place-items-center rounded-full text-xl hover:bg-soft", myReaction(m) === emoji && "bg-brand-purple/20")}>
                {emoji}
              </button>
            ))}
            <button type="button" onClick={choose(() => onDialog("react", m))} aria-label="More emoji" className="grid size-8 place-items-center rounded-full bg-soft text-muted hover:text-ink">
              <PlusIcon className="size-4" />
            </button>
          </div>
          {detail?.can.send && (
            <button type="button" role="menuitem" className={item} onClick={choose(() => reply(m))}>
              Reply
            </button>
          )}
          {m.is_mine && settings.show_read && (
            <button type="button" role="menuitem" className={item} onClick={choose(() => onDialog("info", m))}>
              Message info
            </button>
          )}
          <button type="button" role="menuitem" className={item} onClick={choose(() => onDialog("forward", m))}>
            Forward
          </button>
          <button type="button" role="menuitem" className={item} onClick={choose(() => star(m))}>
            {m.is_starred ? "Unstar" : "Star"}
          </button>
          {m.file && (
            <a role="menuitem" href={fileUrl(groupId ?? 0, m.id, true)} className={item} onClick={onClose}>
              Download
            </a>
          )}
          {m.body && (
            <button type="button" role="menuitem" className={item} onClick={choose(() => navigator.clipboard?.writeText(m.body ?? ""))}>
              Copy
            </button>
          )}
          {canEdit(m) && (
            <button type="button" role="menuitem" className={item} onClick={choose(() => edit(m))}>
              Edit
            </button>
          )}
          {detail?.can.pin && (
            <button type="button" role="menuitem" className={item} onClick={choose(() => pin(m))}>
              {m.is_pinned ? "Unpin" : "Pin"}
            </button>
          )}
        </>
      )}
      <button type="button" role="menuitem" className={`${item} text-red-600`} onClick={choose(() => onDialog("delete", m))}>
        Delete
      </button>
    </div>
  );
}
