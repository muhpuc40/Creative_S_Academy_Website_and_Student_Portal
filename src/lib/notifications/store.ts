"use client";

import { useSyncExternalStore } from "react";

/**
 * What the bell, the notifications page and the dashboard prompt share in the browser:
 *  unread   the badge number (first from GET me, then kept up to date here)
 *  push     browser notifications on this browser:
 *           unknown      not known yet (page still loading)
 *           unavailable  not set up on the server: show nothing
 *           unsupported  this browser has no Web Push
 *           ios-install  iPhone / iPad: only works from the Home Screen app
 *           blocked      the student said no (only the browser's site settings can undo it)
 *           off | on
 *  version  goes up when a new notification arrives, so an open list loads again
 */
export type PushState = "unknown" | "unavailable" | "unsupported" | "ios-install" | "blocked" | "off" | "on";

type State = { ready: boolean; unread: number; push: PushState; version: number };

const initial: State = { ready: false, unread: 0, push: "unknown", version: 0 };
let state: State = initial;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export const notificationStore = {
  get: () => state,
  /** First values from the server (once per page load). */
  seed: (unread: number, push: PushState) => set({ ready: true, unread, push }),
  setUnread: (unread: number) => set({ unread: Math.max(0, unread) }),
  setPush: (push: PushState) => set({ push }),
  /** A browser notification just came in (the service worker told this tab). */
  arrived: () => set({ unread: state.unread + 1, version: state.version + 1 }),
};

export function useNotifications(): State {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => initial,
  );
}
