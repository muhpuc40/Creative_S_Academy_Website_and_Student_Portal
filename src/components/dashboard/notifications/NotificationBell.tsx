"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BellIcon } from "@/components/ui/Icons";
import { topbarIconButton } from "@/components/dashboard/layout/DashboardTopbar";
import { cn } from "@/lib/format";
import { loadNotifications, markAllRead, markRead } from "@/lib/notifications/client";
import { pushStateFor, syncPush } from "@/lib/notifications/push";
import { notificationStore, useNotifications } from "@/lib/notifications/store";
import type { NotificationSummary, StudentNotification } from "@/types/student";
import { NotificationItem, NotificationSkeleton } from "./NotificationItem";
import { PushRow } from "./PushSettings";

/** After the tab was hidden this long, coming back refreshes the badge (one request, no polling). */
const REFRESH_AFTER_HIDDEN_MS = 5 * 60 * 1000;

/**
 * The topbar bell. The badge comes with GET me (`initial`, no request of its own); the list loads
 * only when the bell is opened. A browser notification arriving while the dashboard is open
 * (the service worker tells this tab) adds to the badge at once. `initial` is null while loading.
 */
export function NotificationBell({ initial }: { initial: NotificationSummary | null }) {
  const { unread } = useNotifications();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<StudentNotification[] | null>(null);
  const [stale, setStale] = useState(true);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    const page = await loadNotifications(1);
    setLoading(false);
    if (!page) {
      setFailed(true);
      return;
    }
    setItems(page.data);
    setStale(false);
  }, []);

  const close = useCallback((focusButton = false) => {
    openRef.current = false;
    setOpen(false);
    if (focusButton) button.current?.focus();
  }, []);

  // first values from the server; a login that gave permission before is registered again quietly
  useEffect(() => {
    if (!initial) return;
    notificationStore.seed(initial.unread, pushStateFor(initial.push_available, initial.push_enabled));
    if (initial.push_available && !initial.push_enabled) void syncPush();
  }, [initial]);

  // the service worker: a notification arrived, or one was opened from the browser
  useEffect(() => {
    if (!initial || !("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "csa:notification") return;
      notificationStore.arrived();
      if (openRef.current) void load();
      else setStale(true);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    navigator.serviceWorker.startMessages();
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [initial, load]);

  // back to a tab left open for a while: refresh the badge
  useEffect(() => {
    if (!initial) return;
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > REFRESH_AFTER_HIDDEN_MS) {
        hiddenAt = 0;
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [initial, load]);

  // while open: a click outside or Esc closes it
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close(true);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const toggle = () => {
    if (open) return close();
    openRef.current = true;
    setOpen(true);
    if (stale || !items) void load();
  };

  const openItem = (item: StudentNotification) => {
    if (!item.read) {
      setItems((list) => list?.map((n) => (n.id === item.id ? { ...n, read: true } : n)) ?? null);
      notificationStore.setUnread(notificationStore.get().unread - 1);
      void markRead(item.id);
    }
    close();
  };

  const readAll = async () => {
    setItems((list) => list?.map((n) => ({ ...n, read: true })) ?? null);
    if (!(await markAllRead())) void load();
  };

  const count = initial ? unread : 0;

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        disabled={!initial}
        title="Notifications"
        aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(topbarIconButton, "relative")}
      >
        <BellIcon className="size-5" />
        {count > 0 && (
          <span className="absolute right-0.5 top-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="animate-slide-down fixed inset-x-2 top-[4.25rem] z-40 flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-night/10 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:max-h-[34rem] sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="font-semibold text-ink">Notifications</h2>
            {count > 0 && (
              <button type="button" onClick={readAll} className="text-xs font-semibold text-brand hover:underline">
                Mark all as read
              </button>
            )}
          </div>

          <PushRow />

          <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto">
            {items === null && loading && <NotificationSkeleton />}
            {items === null && failed && (
              <div className="px-4 py-8 text-center text-sm text-muted">
                Couldn&apos;t load notifications.{" "}
                <button type="button" onClick={() => void load()} className="font-semibold text-brand hover:underline">
                  Try again
                </button>
              </div>
            )}
            {items?.length === 0 && (
              <div className="px-6 py-10 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-soft text-brand">
                  <BellIcon className="size-5" />
                </span>
                <p className="mt-3 font-semibold text-ink">You&apos;re all caught up</p>
                <p className="mt-1 text-sm text-muted">Payments, live classes, results and course access news shows here.</p>
              </div>
            )}
            {items && items.length > 0 && (
              <ul className={cn("divide-y divide-line", loading && "opacity-60")}>
                {items.map((item) => (
                  <li key={item.id}>
                    <NotificationItem item={item} onOpen={openItem} compact />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href="/dashboard/notifications"
            onClick={() => close()}
            className="border-t border-line px-4 py-3 text-center text-sm font-semibold text-brand transition hover:bg-soft"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
