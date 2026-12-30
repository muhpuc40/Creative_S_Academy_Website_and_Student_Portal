"use client";

import { chatConfig } from "@/config/chat";

// Browser side of Live chat: talks only to this site's route handler (config/chat.ts).

export class ChatError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const API = chatConfig.api;

/** Sends JSON (or a form with a picture) and gives Laravel's answer; anything else is a ChatError with a text for the user. */
export async function chatApi<T>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: Record<string, unknown> | FormData): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      method,
      headers: { Accept: "application/json", ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}) },
      body: body instanceof FormData ? body : body && JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ChatError("No connection. Please try again.", 0);
  }

  const data = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string[]> };
  if (res.ok) return data as T;

  if (res.status === 401) {
    const here = window.location.pathname + window.location.search;
    // a route handler (clears the cookies), not a page: it needs a real navigation
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/api/auth/expired?next=${encodeURIComponent(here)}`);
  }
  const reason = Object.values(data.errors ?? {})[0]?.[0] ?? (res.status < 500 || res.status === 503 ? data.message : undefined);
  throw new ChatError(reason || "Something went wrong. Please try again.", res.status);
}

/** Where the pieces of an upload go. */
export const chunkUrl = (groupId: number, uploadId: string) => `${API}/groups/${groupId}/uploads/${uploadId}/chunk`;

/** The picture, video or file of a message: usable as an image source or a link. */
export function fileUrl(groupId: number, messageId: number, download = false): string {
  return `${API}/groups/${groupId}/messages/${messageId}/file${download ? "?download=1" : ""}`;
}
