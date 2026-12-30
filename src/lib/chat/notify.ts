"use client";

/*
 * Browser notifications of chat messages: Laravel sends them (App\Jobs\SendChatPush), public/sw.js shows them, one for
 * each group. Turning them on is on the notifications page.
 */

/** The group was read here: its notification can go. */
export async function closeNotification(groupId: number) {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration().catch(() => undefined);
  const shown = await registration?.getNotifications({ tag: `chat-${groupId}` }).catch(() => []);
  shown?.forEach((notification) => notification.close());
}

/** Calls the listener when a chat notification arrives in this browser. @returns stops it */
export function onChatNotification(listener: (groupId: number) => void): () => void {
  if (!("serviceWorker" in navigator)) return () => {};
  const onMessage = (event: MessageEvent) => {
    if (event.data?.type === "csa:chat") listener(Number(String(event.data.tag).replace("chat-", "")));
  };
  navigator.serviceWorker.addEventListener("message", onMessage);
  navigator.serviceWorker.startMessages();
  return () => navigator.serviceWorker.removeEventListener("message", onMessage);
}
