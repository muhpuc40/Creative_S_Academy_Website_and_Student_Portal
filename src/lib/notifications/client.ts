"use client";

// The bell's list: talks only to this site's /api/student/notifications route handlers.
import { getStudent, postStudent } from "@/lib/student/client";
import type { NotificationPage } from "@/types/student";
import { notificationStore } from "./store";

/** One page of notifications (newest first), or null if it couldn't load. Also refreshes the badge. */
export async function loadNotifications(page = 1): Promise<NotificationPage | null> {
  const res = await getStudent<NotificationPage>(`notifications?page=${page}`);
  if (!res.ok || !Array.isArray(res.data.data)) return null;

  notificationStore.setUnread(Number(res.data.unread) || 0);
  return res.data;
}

export async function markRead(id: string): Promise<void> {
  const res = await postStudent<{ unread: number }>(`notifications/${encodeURIComponent(id)}/read`, {});
  if (res.ok) notificationStore.setUnread(Number(res.data.unread) || 0);
}

export async function markAllRead(): Promise<boolean> {
  const res = await postStudent<{ unread: number }>("notifications/read-all", {});
  if (res.ok) notificationStore.setUnread(0);
  return res.ok;
}
