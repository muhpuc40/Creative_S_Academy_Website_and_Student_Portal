"use client";

import { useEffect, useRef, useState } from "react";
import { jumpTo, searchMessages } from "@/lib/chat/store";
import { listTime, messageLine } from "@/lib/chat/text";
import type { ChatMessage } from "@/types/chat";
import { Panel, panelInput } from "./Panel";

type Found = { q: string; rows: ChatMessage[]; more: boolean; failed: boolean };

/** Searches the open group. */
export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const latest = useRef(""); // answers to an older question are ignored
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const load = async (question: string, before?: ChatMessage[]) => {
    try {
      const page = await searchMessages(question, before?.at(-1)?.id);
      if (latest.current === question) setFound({ q: question, rows: [...(before ?? []), ...page.data], more: page.has_more, failed: false });
    } catch {
      if (latest.current === question) setFound({ q: question, rows: before ?? [], more: false, failed: true });
    }
  };

  const ask = (value: string) => {
    setQ(value);
    clearTimeout(timer.current);
    const question = value.trim();
    latest.current = question;
    if (!question) return setFound(null);
    timer.current = setTimeout(() => void load(question), 300);
  };

  const goTo = (m: ChatMessage) => {
    if (window.innerWidth < 1280) onClose(); // it covers the messages
    void jumpTo(m.id);
  };

  return (
    <Panel title="Search messages" onClose={onClose}>
      <div className="sticky top-0 bg-surface p-3">
        <input
          type="search"
          autoFocus
          value={q}
          onChange={(e) => ask(e.target.value)}
          maxLength={100}
          placeholder="Search in this group…"
          aria-label="Search in this group"
          className={panelInput}
        />
      </div>
      <div aria-live="polite">
        {found && !found.rows.length && <p className="px-6 py-8 text-center text-sm text-muted">{found.failed ? "The search didn't work. Please try again." : "No message matches."}</p>}
        <ul>
          {found?.rows.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => goTo(m)} className="block w-full px-4 py-3 text-left hover:bg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand">
                <span className="flex justify-between gap-2 text-xs text-muted">
                  <span className="truncate font-semibold text-ink">{m.is_mine ? "You" : m.sender?.name}</span>
                  <span className="shrink-0">{listTime(m.created_at)}</span>
                </span>
                <span className="mt-0.5 line-clamp-3 break-words text-sm text-ink">{messageLine(m)}</span>
                {m.file && m.body && <span className="block truncate text-xs text-muted">{m.file.name}</span>}
              </button>
            </li>
          ))}
        </ul>
        {found?.more && (
          <button type="button" onClick={() => void load(found.q, found.rows)} className="w-full py-3 text-sm font-semibold text-brand hover:underline">
            Show more
          </button>
        )}
      </div>
    </Panel>
  );
}
