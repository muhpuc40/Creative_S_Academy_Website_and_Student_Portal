"use client";

import { useState } from "react";
import { BellIcon } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { loadNotifications, markAllRead, markRead } from "@/lib/notifications/client";
import { notificationStore, useNotifications } from "@/lib/notifications/store";
import type { NotificationPage, StudentNotification } from "@/types/student";
import { NotificationItem } from "./NotificationItem";

/**
 * /dashboard/notifications: every notification, newest first. The first page comes with the page;
 * "Load more" fetches the next 15. A notification arriving meanwhile shows a "new" button
 * instead of moving the list under the reader.
 */
export function NotificationsFeed({ initial }: { initial: NotificationPage }) {
  const { unread, version } = useNotifications();
  const [items, setItems] = useState(initial.data);
  const [next, setNext] = useState(initial.next_page);
  const [seen, setSeen] = useState(version);
  const [busy, setBusy] = useState<"more" | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPage = async (page: number) => {
    setBusy(page === 1 ? "new" : "more");
    setError(null);
    const data = await loadNotifications(page);
    setBusy(null);
    if (!data) {
      setError("Couldn't load notifications. Please try again.");
      return;
    }
    setItems((current) => (page === 1 ? data.data : [...current, ...data.data.filter((n) => !current.some((c) => c.id === n.id))]));
    setNext(data.next_page);
    if (page === 1) setSeen(notificationStore.get().version);
  };

  const openItem = (item: StudentNotification) => {
    if (item.read) return;
    setItems((list) => list.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    notificationStore.setUnread(notificationStore.get().unread - 1);
    void markRead(item.id);
  };

  const readAll = async () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    if (!(await markAllRead())) setError("Couldn't mark them as read. Please try again.");
  };

  const hasUnread = unread > 0 || items.some((n) => !n.read);

  if (items.length === 0 && version === seen) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-soft text-brand">
          <BellIcon className="size-5" />
        </span>
        <p className="mt-3 font-semibold text-ink">No notifications yet</p>
        <p className="mt-1 text-sm text-muted">Payments, live classes, results and course access news will show here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {(version !== seen || hasUnread) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {version !== seen ? (
            <Button size="sm" onClick={() => void loadPage(1)} disabled={busy !== null}>
              {busy === "new" ? "Loading…" : "Show new notifications"}
            </Button>
          ) : (
            <span />
          )}
          {hasUnread && (
            <button type="button" onClick={readAll} className="text-sm font-semibold text-brand hover:underline">
              Mark all as read
            </button>
          )}
        </div>
      )}

      {error && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}

      <ul className={cn("divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface", busy === "new" && "opacity-60")}>
        {items.map((item) => (
          <li key={item.id}>
            <NotificationItem item={item} onOpen={openItem} />
          </li>
        ))}
      </ul>

      {next && (
        <div className="text-center">
          <Button variant="outline" size="sm" onClick={() => void loadPage(next)} disabled={busy !== null}>
            {busy === "more" ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}
