"use client";

import { useSyncExternalStore } from "react";
import { fileUrl } from "./client";

/** Plays voice messages, one at a time. */
type Playing = { id: number | null; playing: boolean; time: number; failed: number | null };

const silent: Playing = { id: null, playing: false, time: 0, failed: null };
let state: Playing = silent;
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<Playing>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export function useVoice(): Playing {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => silent,
  );
}

export function toggleVoice(groupId: number, messageId: number) {
  if (audio && state.id === messageId) {
    if (state.playing) audio.pause();
    else void audio.play().catch(() => {});
    return;
  }
  audio?.pause();
  const next = new Audio(fileUrl(groupId, messageId));
  audio = next;
  set({ id: messageId, playing: false, time: 0, failed: null });
  const when = (change: () => Partial<Playing>) => () => {
    if (audio === next) set(change());
  };
  next.ontimeupdate = when(() => ({ time: next.currentTime }));
  next.onplay = when(() => ({ playing: true }));
  next.onpause = when(() => ({ playing: false }));
  next.onended = when(() => silent);
  next.onerror = when(() => ({ ...silent, failed: messageId }));
  void next.play().catch(() => {});
}

export function stopVoice() {
  audio?.pause();
  audio = null;
  if (state !== silent) {
    state = silent;
    listeners.forEach((listener) => listener());
  }
}
