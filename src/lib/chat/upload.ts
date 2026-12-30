"use client";

import { chatApi, chunkUrl, ChatError } from "./client";

/*
 * Sends one file up in pieces (chunkit, through this site's route handler). A dropped connection is tried again a few
 * times; "Try again" later carries on from the last piece the server has.
 */

type Status = { status: string; offset: number; chunk_size: number; failure_reason: string | null };

type Hooks = {
  /** 0 to 99 */
  onProgress: (percent: number) => void;
  /** the upload's id: keep it, to carry on after an error */
  onStart: (uploadId: string) => void;
  signal: AbortSignal;
};

const LOST = "Connection lost.";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** @returns the finished upload's id, for POST messages */
export async function uploadFile(groupId: number, file: File, uploadId: string | null, { onProgress, onStart, signal }: Hooks): Promise<string> {
  const base = `/groups/${groupId}/uploads`;
  const ask = (id: string) => chatApi<Status>("GET", `${base}/${id}/status`);
  const stopIfCancelled = () => {
    if (signal.aborted) throw new ChatError("Cancelled", 0);
  };

  let id = uploadId;
  let at = { offset: 0, chunkSize: 0, status: "pending" };
  if (id) {
    const saved = await ask(id).catch((e: ChatError) => (e.status === 404 ? null : Promise.reject(e)));
    if (!saved || saved.status === "failed") id = null;
    else at = { offset: saved.offset, chunkSize: saved.chunk_size, status: saved.status };
  }
  if (!id) {
    const started = await chatApi<{ upload_id: string; chunk_size: number }>("POST", base, { original_name: file.name, total_bytes: file.size });
    id = started.upload_id;
    at = { offset: 0, chunkSize: started.chunk_size, status: "pending" };
    onStart(id);
  }

  const joining = () => at.status === "completed" || at.status === "merging";
  for (let lost = 0; at.offset < file.size && !joining(); ) {
    stopIfCancelled();
    try {
      at.offset = await sendPiece(chunkUrl(groupId, id), file, at.offset, at.chunkSize, onProgress, signal);
      lost = 0;
    } catch (e) {
      if (signal.aborted || !(e instanceof ChatError) || e.status !== 0 || ++lost > 3) throw e;
      await wait(1500 * lost);
      const now = await ask(id).catch(() => null);
      if (now) at = { offset: now.offset, chunkSize: now.chunk_size, status: now.status };
    }
  }

  if (!joining()) await chatApi("POST", `${base}/${id}/complete`, {});
  // a small file is ready at once; a big one is put together by the server's queue
  for (let tries = 0; tries < 400; tries++) {
    stopIfCancelled();
    const { status, failure_reason } = await ask(id);
    if (status === "completed") return id;
    if (status === "failed") throw new ChatError(failure_reason ?? "The file was refused.", 422);
    await wait(tries < 3 ? 300 : 1500);
  }
  throw new ChatError("The server is taking too long. Try again in a moment.", 0);
}

/** One piece, by XMLHttpRequest (fetch can't tell how much has been sent). @returns where to go on */
function sendPiece(url: string, file: File, offset: number, chunkSize: number, onProgress: Hooks["onProgress"], signal: AbortSignal): Promise<number> {
  return new Promise((resolve, reject) => {
    const index = Math.floor(offset / chunkSize);
    const start = index * chunkSize;
    const form = new FormData();
    form.append("index", String(index));
    form.append("chunk", file.slice(start, start + chunkSize), "chunk.bin");

    const xhr = new XMLHttpRequest();
    const cancel = () => xhr.abort();
    xhr.open("POST", url);
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("Upload-Offset", String(start));
    xhr.upload.onprogress = (e) => onProgress(Math.min(99, Math.floor(((start + e.loaded) / file.size) * 100)));
    xhr.onerror = () => reject(new ChatError(LOST, 0));
    xhr.onabort = () => reject(new ChatError("Cancelled", 0));
    xhr.onload = () => {
      const next = Number.parseInt(xhr.getResponseHeader("Upload-Offset") ?? "", 10);
      // 409: the server is somewhere else; go on from there
      if (!Number.isNaN(next) && (xhr.status === 200 || (xhr.status === 409 && next !== start))) return resolve(next);
      let message: unknown;
      try {
        message = (JSON.parse(xhr.responseText) as { message?: string }).message;
      } catch {
        // not JSON (a proxy's error page)
      }
      reject(new ChatError(typeof message === "string" ? message : "The upload failed.", xhr.status === 503 ? 0 : xhr.status));
    };
    xhr.onloadend = () => signal.removeEventListener("abort", cancel);
    signal.addEventListener("abort", cancel, { once: true });
    xhr.send(form);
  });
}
