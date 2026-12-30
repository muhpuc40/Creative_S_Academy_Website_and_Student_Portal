"use client";

import { useEffect, useState } from "react";
import { messageInfo } from "@/lib/chat/store";
import { clockTime, dayName } from "@/lib/chat/text";
import type { ChatMessage, MessageInfo } from "@/types/chat";
import { Dialog } from "./Dialog";
import { Face } from "./Face";

/** Who has read one of the student's own messages, and when. */
export function MessageInfoDialog({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  const [info, setInfo] = useState<MessageInfo | "failed" | null>(null);

  useEffect(() => {
    let current = true;
    messageInfo(message).then(
      (data) => current && setInfo(data),
      () => current && setInfo("failed"),
    );
    return () => {
      current = false;
    };
  }, [message]);

  return (
    <Dialog title="Message info" onClose={onClose}>
      {info === null && <p className="py-4 text-center text-sm text-muted">Loading…</p>}
      {info === "failed" && <p className="py-4 text-center text-sm text-muted">This couldn&apos;t be loaded. Please try again.</p>}
      {info && info !== "failed" && (
        <div className="space-y-5">
          {info.read.length > 0 && (
            <People title="Read by" count={info.read.length}>
              {info.read.map((p) => (
                <Person key={p.id} {...p} when={p.read_at ? `${dayName(p.read_at)}, ${clockTime(p.read_at)}` : null} />
              ))}
            </People>
          )}
          {info.unread.length > 0 && (
            <People title="Not read yet" count={info.unread.length}>
              {info.unread.map((p) => (
                <Person key={p.id} {...p} when={null} />
              ))}
            </People>
          )}
          {!info.read.length && !info.unread.length && <p className="py-4 text-center text-sm text-muted">No one to show for this message.</p>}
        </div>
      )}
    </Dialog>
  );
}

function People({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-xs font-semibold text-muted">
        {title} {count}
      </h3>
      <ul>{children}</ul>
    </section>
  );
}

function Person({ name, avatar, when }: { name: string; avatar: string | null; when: string | null }) {
  return (
    <li className="flex items-center gap-3 py-2 text-sm">
      <Face src={avatar} name={name} className="size-9 text-sm" />
      <span className="min-w-0">
        <span className="block truncate font-medium">{name}</span>
        {when && <span className="block text-xs text-muted">{when}</span>}
      </span>
    </li>
  );
}
