"use client";

// Browser side of the course pages: talks only to this site's /api/student/* route handlers.
import type { PlayLink } from "@/types/learn";

export type LearnResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; reason: string | null; body: Record<string, unknown> };

/** A recorded video (item) or a live class's recording (class): they have the same actions. */
export type VideoTarget = { kind: "item" | "recording"; id: number };

const paths = {
  link: (t: VideoTarget) => (t.kind === "item" ? `items/${t.id}/play` : `classes/${t.id}/recording`),
  position: (t: VideoTarget) => (t.kind === "item" ? `items/${t.id}/position` : `classes/${t.id}/recording/position`),
  complete: (t: VideoTarget) => (t.kind === "item" ? `items/${t.id}/complete` : `classes/${t.id}/recording/complete`),
};

/** The session ended: log in again, then come back to this page. */
function expired(): void {
  const here = window.location.pathname + window.location.search;
  // a route handler (clears the cookies), not a page: it needs a real navigation
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/api/auth/expired?next=${encodeURIComponent(here)}`);
}

async function call<T>(path: string, method: "GET" | "POST" = "GET", body?: Record<string, unknown>): Promise<LearnResult<T>> {
  try {
    const res = await fetch(`/api/student/${path}`, {
      method,
      headers: body ? { Accept: "application/json", "Content-Type": "application/json" } : { Accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (res.status === 401) expired();
    if (res.ok) return { ok: true, data: (json.data ?? json) as T };
    return {
      ok: false,
      status: res.status,
      message: typeof json.message === "string" ? json.message : "Something went wrong. Please try again.",
      reason: typeof json.reason === "string" ? json.reason : null,
      body: json,
    };
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", reason: null, body: {} };
  }
}

/** The video's link (uploaded videos: a signed link valid for 2 hours) and where to resume. */
export function getVideoLink(target: VideoTarget) {
  return call<PlayLink>(paths.link(target));
}

/**
 * Where the student is in the video (resume point). Fire and forget. `keepalive` lets it finish
 * while the page is closing.
 */
export function saveVideoPosition(target: VideoTarget, seconds: number, keepalive = false): void {
  void fetch(`/api/student/${paths.position(target)}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ seconds: Math.max(0, Math.floor(seconds)) }),
    keepalive,
  }).catch(() => {});
}

/** "Mark as complete" (no watch-time check). Answers with the course's new progress. */
export function completeVideo(target: VideoTarget) {
  return call<{ progress_percent: number; completed: boolean }>(paths.complete(target), "POST", {});
}

/** A renewal order for this enrollment (then the student pays it on its order page). */
export function renewAccess(enrollmentId: number) {
  return call<{ order_no: string }>(`enrollments/${enrollmentId}/renew`, "POST", {});
}

export type UploadOutcome =
  | { ok: true }
  | { ok: false; message: string; aborted?: boolean };

/**
 * Uploads one file (multipart "file") to an /api/student/{path} upload handler, reporting progress
 * 0..1. XMLHttpRequest rather than fetch: only it reports upload progress. Returns a cancel function
 * through `onStart`.
 */
export function uploadFile(path: string, file: File, onProgress: (share: number) => void, onStart?: (cancel: () => void) => void): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file);

    xhr.open("POST", `/api/student/${path}`);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      let json: Record<string, unknown> = {};
      try {
        json = JSON.parse(xhr.responseText) as Record<string, unknown>;
      } catch {
        // not JSON (a proxy's error page): the generic message below
      }
      if (xhr.status === 401) {
        expired();
        return resolve({ ok: false, message: "Your session has ended. Please log in again." });
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve({ ok: true });

      const errors = json.errors as Record<string, string[]> | undefined;
      const message = errors?.file?.[0] ?? (typeof json.message === "string" ? json.message : null);
      resolve({ ok: false, message: message ?? (xhr.status === 413 ? "The file is too large." : "The upload failed. Please try again.") });
    };
    xhr.onerror = () => resolve({ ok: false, message: "The upload stopped: check your internet connection and try again." });
    xhr.onabort = () => resolve({ ok: false, message: "Upload cancelled.", aborted: true });

    onStart?.(() => xhr.abort());
    xhr.send(form);
  });
}
