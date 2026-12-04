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

/** What a file is for: one assignment, or one exam. */
export type UploadFor = { assignment_id: number } | { exam_id: number };

export type UploadOutcome =
  | { ok: true }
  | { ok: false; message: string; aborted?: boolean };

type UploadHooks = {
  /** 0..1 while the pieces go up */
  onProgress: (share: number) => void;
  /** "joining": every piece is in, the server is putting the file together */
  onPhase: (phase: "uploading" | "joining") => void;
  signal: AbortSignal;
};

class Stop extends Error {
  constructor(message: string, readonly aborted = false) {
    super(message);
  }
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(timer);
      reject(new Stop("Upload cancelled.", true));
    }, { once: true });
  });

/** The first field error, else the message. */
function problem(body: Record<string, unknown>, fallback: string): string {
  const errors = body.errors as Record<string, string[]> | undefined;
  const first = errors ? Object.values(errors)[0]?.[0] : undefined;
  return first ?? (typeof body.message === "string" ? body.message : fallback);
}

/** Remembered per file, so choosing the same file again carries on where it stopped. */
function memoryKey(file: File, target: UploadFor): string {
  const work = "exam_id" in target ? `exam-${target.exam_id}` : `assignment-${target.assignment_id}`;
  return `csa-upload:${work}:${file.name}:${file.size}:${file.lastModified}`;
}
const remember = {
  get: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } },
  set: (key: string, id: string) => { try { localStorage.setItem(key, id); } catch { /* private mode: no resume */ } },
  forget: (key: string) => { try { localStorage.removeItem(key); } catch { /* nothing to forget */ } },
};

type UploadState = { id: string; chunkSize: number; offset: number; status: string };

/** GET status of a remembered upload: null when it can't be continued (gone, failed, another file). */
async function savedUpload(id: string, file: File): Promise<UploadState | null> {
  const res = await call<{ status: string; offset: number; chunk_size: number; total_bytes: number }>(`uploads/${id}/status`);
  if (!res.ok || res.data.total_bytes !== file.size || res.data.status === "failed") return null;
  return { id, chunkSize: res.data.chunk_size, offset: res.data.offset, status: res.data.status };
}

/**
 * One piece, by XMLHttpRequest (fetch can't report upload progress). Answers with the server's
 * resume point (Upload-Offset): normally the end of this piece, or where it really is on a 409.
 */
function sendPiece(upload: UploadState, file: File, index: number, hooks: UploadHooks): Promise<{ status: number; offset: number; message: string | null }> {
  return new Promise((resolve, reject) => {
    const start = index * upload.chunkSize;
    const form = new FormData();
    form.append("index", String(index));
    form.append("chunk", file.slice(start, start + upload.chunkSize), "chunk.bin");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/student/uploads/${upload.id}/chunk`);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("Upload-Offset", String(start));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) hooks.onProgress(Math.min(0.99, (start + event.loaded) / file.size));
    };
    xhr.onload = () => {
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(xhr.responseText) as Record<string, unknown>;
      } catch {
        // not JSON (a proxy's error page)
      }
      const header = Number.parseInt(xhr.getResponseHeader("Upload-Offset") ?? "", 10);
      const offset = Number.isNaN(header) ? Number(body.offset ?? Number.NaN) : header;
      resolve({ status: xhr.status, offset, message: typeof body.message === "string" ? body.message : null });
    };
    xhr.onerror = () => reject(new Error("network"));
    xhr.onabort = () => reject(new Stop("Upload cancelled.", true));
    const cancel = () => xhr.abort();
    hooks.signal.addEventListener("abort", cancel, { once: true });
    xhr.onloadend = () => hooks.signal.removeEventListener("abort", cancel);
    xhr.send(form);
  });
}

/**
 * Uploads a file for an assignment or an exam in pieces (chunkit, through /api/student/uploads), then
 * waits until the server has joined them. Returns the finished upload's id, to hand in.
 * Resumable: choosing the same file again (after a lost connection, Cancel or a page reload)
 * carries on from the last piece the server has. A dropped piece is retried a few times by itself.
 */
export async function uploadInPieces(file: File, target: UploadFor, hooks: UploadHooks): Promise<{ ok: true; uploadId: string } | { ok: false; message: string; aborted?: boolean }> {
  const key = memoryKey(file, target);
  try {
    hooks.onPhase("uploading");
    let upload: UploadState | null = null;
    const saved = remember.get(key);
    if (saved) upload = await savedUpload(saved, file);

    if (!upload) {
      remember.forget(key);
      const started = await call<{ upload_id: string; chunk_size: number }>("uploads", "POST", {
        original_name: file.name,
        total_bytes: file.size,
        mime_type: file.type || null,
        ...target,
      });
      if (!started.ok) throw new Stop(problem(started.body, started.message));
      upload = { id: started.data.upload_id, chunkSize: started.data.chunk_size, offset: 0, status: "pending" };
      remember.set(key, upload.id);
    }

    // the pieces the server doesn't have yet
    let conflicts = 0;
    let retries = 0;
    while (upload.status !== "completed" && upload.status !== "merging" && upload.offset < file.size) {
      if (hooks.signal.aborted) throw new Stop("Upload cancelled.", true);
      hooks.onProgress(upload.offset / file.size);
      const index = Math.floor(upload.offset / upload.chunkSize);

      let answer;
      try {
        answer = await sendPiece(upload, file, index, hooks);
      } catch (error) {
        if (error instanceof Stop) throw error;
        // the connection dropped: wait a little, then ask the server where it stands and carry on
        if (++retries > 4) throw new Stop("The connection keeps dropping. Check your internet, then choose the same file again to continue where it stopped.");
        await wait(2000 * retries, hooks.signal);
        upload = (await savedUpload(upload.id, file)) ?? upload;
        continue;
      }

      if (answer.status === 401) {
        expired();
        throw new Stop("Your session has ended. Please log in again.");
      }
      if ((answer.status === 200 || answer.status === 409) && !Number.isNaN(answer.offset)) {
        // 409: the server is somewhere else (a piece got lost, or another tab helped): continue from there
        if (answer.status === 409 && ++conflicts > 5) throw new Stop(answer.message ?? "The server keeps refusing this piece. Try again.");
        if (answer.status === 200) retries = 0;
        upload.offset = answer.offset;
        continue;
      }
      if (answer.status === 404 || answer.status === 410) {
        remember.forget(key);
        throw new Stop("This upload has expired. Choose the file again to start over.");
      }
      throw new Stop(answer.message ?? "The upload failed. Please try again.");
    }
    hooks.onProgress(1);

    // every piece is in: the server joins them (a queue job), then the file is ready to hand in
    hooks.onPhase("joining");
    if (upload.status !== "completed" && upload.status !== "merging") {
      const done = await call<{ status: string }>(`uploads/${upload.id}/complete`, "POST", {});
      if (!done.ok) throw new Stop(problem(done.body, done.message));
    }
    for (let attempt = 0; attempt < 400; attempt++) {
      const state = await call<{ status: string; failure_reason: string | null }>(`uploads/${upload.id}/status`);
      if (state.ok && state.data.status === "completed") {
        remember.forget(key);
        return { ok: true, uploadId: upload.id };
      }
      if (state.ok && state.data.status === "failed") {
        remember.forget(key);
        throw new Stop(state.data.failure_reason ?? "The file was refused. Please upload a different file.");
      }
      await wait(1500, hooks.signal);
    }
    throw new Stop("The server is taking too long to finish the file. Choose the same file again in a minute.");
  } catch (error) {
    if (error instanceof Stop) return { ok: false, message: error.message, aborted: error.aborted };
    return { ok: false, message: "The upload stopped: check your internet connection, then choose the same file again to continue." };
  }
}

/** Hands in a finished upload: POST assignments/{id}/submission or exams/{id}/answer with { upload_id }. */
export function handIn(path: string, uploadId: string) {
  return call<Record<string, unknown>>(path, "POST", { upload_id: uploadId });
}
