"use client";

import { useState } from "react";
import { forward, useChat } from "@/lib/chat/store";
import { cn } from "@/lib/format";
import type { ChatMessage } from "@/types/chat";
import { Dialog, dialogButton } from "./Dialog";
import { Face } from "./Face";

const MAX_GROUPS = 5;

/** Sends a message on to other groups of the student, up to five at once. */
export function ForwardDialog({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  const { groups, error } = useChat();
  const [chosen, setChosen] = useState<number[]>([]);
  const [state, setState] = useState<"" | "sending" | "failed">("");

  const send = async () => {
    setState("sending");
    if (await forward(message, chosen)) onClose();
    else setState("failed");
  };

  return (
    <Dialog title="Forward to" onClose={onClose}>
      <ul className="-mx-2">
        {(groups ?? []).map((group) => {
          const on = chosen.includes(group.id);
          const off = !group.can_send || (!on && chosen.length >= MAX_GROUPS);
          return (
            <li key={group.id}>
              <label className={cn("flex items-center gap-3 rounded-xl px-2 py-2", off ? "opacity-50" : "cursor-pointer hover:bg-soft")}>
                <input type="checkbox" checked={on} disabled={off} onChange={() => setChosen(on ? chosen.filter((id) => id !== group.id) : [...chosen, group.id])} className="size-4 accent-brand" />
                <Face src={group.picture} name={group.name} className="size-9 text-sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{group.name}</span>
                  {!group.can_send && <span className="block text-xs text-muted">Only group admins can send</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {state === "failed" && error && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button type="button" disabled={!chosen.length || state === "sending"} onClick={() => void send()} className={`${dialogButton} bg-brand-gradient mt-4 text-white hover:opacity-95`}>
        Forward
      </button>
    </Dialog>
  );
}
