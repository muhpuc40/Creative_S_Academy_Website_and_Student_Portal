"use client";

import { useSyncExternalStore } from "react";
import { chatApi } from "./client";

/** The number beside "Live chat" in the menu. The chat page keeps it up to date itself while it is open. */
let count = 0;
const listeners = new Set<() => void>();

export function setUnreadChats(next: number) {
  if (next === count) return;
  count = next;
  listeners.forEach((listener) => listener());
}

export async function loadUnreadChats() {
  try {
    const { data } = await chatApi<{ data: { unread: number } }>("GET", "/unread");
    setUnreadChats(Number(data.unread) || 0);
  } catch {
    // the next check tries again
  }
}

export function useUnreadChats(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => count,
    () => 0,
  );
}
