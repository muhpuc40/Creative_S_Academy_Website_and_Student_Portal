"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { fieldError, sendStudent } from "@/lib/student/client";
import { MAX_MESSAGE } from "@/lib/support/files";
import { FilePicker } from "./FilePicker";

/** The reply box under an open ticket: message + files. Sent, it shows in the conversation above. */
export function ReplyForm({ ticketNo }: { ticketNo: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);

    const form = new FormData();
    form.set("message", message);
    files.forEach((file) => form.append("attachments[]", file));

    const result = await sendStudent(`support/tickets/${encodeURIComponent(ticketNo)}/replies`, "POST", form);
    setBusy(false);
    if (!result.ok) {
      setError(fieldError(result.errors, "message") ?? fieldError(result.errors, "attachments") ?? result.message);
      return;
    }
    setMessage("");
    setFiles([]);
    setFileNote(null);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <label htmlFor="reply-message" className="text-sm font-semibold text-ink">
        Your reply
      </label>
      <textarea
        id="reply-message"
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        maxLength={MAX_MESSAGE}
        required
        placeholder="Write your reply…"
        className={cn(
          "mt-2 block w-full rounded-xl border bg-transparent px-4 py-3 text-ink outline-none transition focus:ring-4",
          error ? "border-red-400 focus:border-red-500 focus:ring-red-500/10" : "border-line focus:border-brand focus:ring-brand/10",
        )}
      />
      {(error || fileNote) && <p className="mt-2 text-xs text-red-600">{error ?? fileNote}</p>}

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <FilePicker files={files} onChange={setFiles} onProblem={setFileNote} disabled={busy} />
        <Button type="submit" disabled={busy} className="w-full shrink-0 sm:w-auto">
          {busy ? "Sending…" : "Send reply"}
        </Button>
      </div>
    </form>
  );
}
