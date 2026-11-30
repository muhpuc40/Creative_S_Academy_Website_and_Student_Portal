"use client";

// Browser notifications (Web Push) on this browser: permission, the service worker (/sw.js) and the
// subscription Laravel sends to. The browser keeps the subscription; Laravel ties it to this login.
import { getStudent, postStudent } from "@/lib/student/client";
import { notificationStore, type PushState } from "./store";

const WORKER = "/sw.js";

/** Can this browser get notifications at all? */
export function pushSupport(): "supported" | "ios-install" | "unsupported" {
  if (typeof window === "undefined") return "unsupported";
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "supported";

  // iPhone / iPad: Web Push only works in the app added to the Home Screen (iOS 16.4 and later)
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed = window.matchMedia("(display-mode: standalone)").matches;
  return ios && !installed ? "ios-install" : "unsupported";
}

/** The state to show, from what GET me said and what this browser allows. */
export function pushStateFor(available: boolean, enabledForThisLogin: boolean): PushState {
  if (!available) return "unavailable";
  const support = pushSupport();
  if (support !== "supported") return support;
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission === "default") return "off";
  return enabledForThisLogin ? "on" : "off";
}

/** Has the student never been asked on this browser? (the dashboard prompt only shows then) */
export function neverAsked(): boolean {
  return pushSupport() === "supported" && Notification.permission === "default";
}

/**
 * "Turn on" (must run from a click: browsers only show the permission question after one).
 * Returns an error message, or null when it worked or the student said no.
 */
export async function turnOnPush(): Promise<string | null> {
  if (pushSupport() !== "supported") return "This browser can't show notifications.";

  let permission: NotificationPermission;
  try {
    permission = await Notification.requestPermission();
  } catch {
    return "This browser can't show notifications.";
  }
  if (permission !== "granted") {
    notificationStore.setPush(permission === "denied" ? "blocked" : "off");
    return null;
  }

  return registerThisBrowser();
}

/**
 * Permission was given before, but this login has no subscription on the server (a new login, or
 * the server's keys changed): register again without asking anything.
 */
export async function syncPush(): Promise<void> {
  if (pushSupport() === "supported" && Notification.permission === "granted") await registerThisBrowser();
}

export async function turnOffPush(): Promise<string | null> {
  try {
    const registration = await navigator.serviceWorker.getRegistration(WORKER);
    await (await registration?.pushManager.getSubscription())?.unsubscribe();
  } catch {
    // the browser side is gone anyway if this fails; the server side is what matters below
  }

  const res = await postStudent<{ enabled: boolean }>("push/unsubscribe", {});
  if (!res.ok) return res.message;

  notificationStore.setPush("off");
  return null;
}

async function registerThisBrowser(): Promise<string | null> {
  const keyRes = await getStudent<{ public_key: string | null }>("push");
  if (!keyRes.ok) return keyRes.message;
  const key = keyRes.data.public_key;
  if (!key) {
    notificationStore.setPush("unavailable");
    return null;
  }

  try {
    await navigator.serviceWorker.register(WORKER, { scope: "/", updateViaCache: "none" });
    const registration = await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();
    if (subscription && !sameKey(subscription.options.applicationServerKey, key)) {
      await subscription.unsubscribe();   // made with old server keys: it can never receive anything
      subscription = null;
    }
    subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) });

    const res = await postStudent<{ enabled: boolean }>("push", subscription.toJSON() as Record<string, unknown>);
    if (!res.ok) return res.message;
  } catch {
    return "Couldn't turn on notifications in this browser. Please try again.";
  }

  notificationStore.setPush("on");
  return null;
}

/** base64url -> bytes (the server's public key, as pushManager.subscribe() wants it) */
function toBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function sameKey(current: ArrayBuffer | null, key: string): boolean {
  if (!current) return false;
  const a = new Uint8Array(current);
  const b = toBytes(key);
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}
