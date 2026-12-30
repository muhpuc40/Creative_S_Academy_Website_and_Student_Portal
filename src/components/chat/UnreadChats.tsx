"use client";

import { useEffect } from "react";
import { cn } from "@/lib/format";
import { onChatNotification } from "@/lib/chat/notify";
import { loadUnreadChats, useUnreadChats } from "@/lib/chat/unread";

const CHECK_EVERY_MS = 60 * 1000;

/**
 * The number of unread messages beside "Live chat" in the menu. Asked for once a minute while the tab is visible,
 * when the user comes back to it and when a browser notification arrives. On the chat page itself (`active`) the chat keeps it up to date.
 */
export function UnreadChats({ active }: { active: boolean }) {
  const unread = useUnreadChats();

  useEffect(() => {
    if (active) return;
    const check = () => {
      if (!document.hidden) void loadUnreadChats();
    };
    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    const stop = onChatNotification(() => void loadUnreadChats());
    return () => {
      stop();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [active]);

  if (!unread) return null;
  return (
    <span className={cn("ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold", active ? "bg-white text-brand-purple" : "bg-brand-gradient text-white")}>
      <span aria-hidden>{unread > 99 ? "99+" : unread}</span>
      <span className="sr-only">{unread} unread messages</span>
    </span>
  );
}
