// Creative S Academy service worker: browser notifications ONLY. No caching and no offline pages,
// so it never changes how the website loads. Registered when someone turns notifications on
// (src/lib/notifications/push.ts). The same file is in the student website and in both panels;
// only the next two lines differ.

const API = "/api/student";
const FALLBACK_URL = "/dashboard/notifications";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// A message from Laravel:
//   the bell       { id, kind, title, body, url }           App\Jobs\SendWebPush
//   a chat group   { kind: "chat", tag, title, body, url }   App\Jobs\SendChatPush
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  const chat = data.kind === "chat";

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(data.title || "Creative S Academy", {
        body: data.body || "",
        icon: "/icon-192.png",
        badge: "/badge-96.png",
        // the same message sent twice replaces itself; a chat group's newest message replaces the one before it
        tag: data.tag || data.id || undefined,
        renotify: chat && Boolean(data.tag), // ... and makes a sound again
        data: { id: data.id || null, url: sitePath(data.url) },
      });
      // open tabs update their bell, or their number of unread chats, at once
      await tellTabs(chat ? { type: "csa:chat", tag: data.tag } : { type: "csa:notification", id: data.id || null });
    })(),
  );
});

// Clicked: mark it read, then show its page in an open tab of the site (or a new one).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { id, url } = event.notification.data || {};
  const target = new URL(sitePath(url), self.location.origin).href;

  event.waitUntil(
    (async () => {
      if (id) {
        await fetch(`${API}/notifications/${encodeURIComponent(id)}/read`, {
          method: "POST",
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        }).catch(() => {});
      }

      const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const tab = tabs.find((client) => new URL(client.url).origin === self.location.origin);
      if (tab && typeof tab.navigate === "function") {
        await tab.focus();
        return tab.navigate(target).catch(() => self.clients.openWindow(target));
      }
      return self.clients.openWindow(target);
    })(),
  );
});

// The browser replaced the subscription (rare): register the new one with the same server key.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const res = await fetch(`${API}/push`, { credentials: "same-origin", headers: { Accept: "application/json" } });
      const { public_key: key } = await res.json();
      if (!key) return;
      const subscription = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) });
      await fetch(`${API}/push`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
    })().catch(() => {}),
  );
});

async function tellTabs(message) {
  const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  tabs.forEach((tab) => tab.postMessage(message));
}

/** Only a path on this site ("/dashboard/..."), never another website. */
function sitePath(url) {
  return typeof url === "string" && url.startsWith("/") && !url.startsWith("//") ? url : FALLBACK_URL;
}

function toBytes(base64url) {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}
