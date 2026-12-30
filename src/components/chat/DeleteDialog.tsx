"use client";

import { remove, useChat } from "@/lib/chat/store";
import type { ChatMessage } from "@/types/chat";
import { Dialog, dialogButton } from "./Dialog";

/** Delete for me, or for everyone (own messages; group admins: anyone's). */
export function DeleteDialog({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  const { detail } = useChat();

  const choose = (whom: "me" | "everyone") => {
    onClose();
    void remove(message, whom);
  };

  return (
    <Dialog title="Delete message?" onClose={onClose}>
      <div className="space-y-2">
        {!message.deleted && (message.is_mine || detail?.can.manage) && (
          <button type="button" onClick={() => choose("everyone")} className={`${dialogButton} bg-red-600 text-white hover:opacity-90 dark:text-night`}>
            Delete for everyone
          </button>
        )}
        <button type="button" onClick={() => choose("me")} className={`${dialogButton} border border-line hover:bg-soft`}>
          Delete for me
        </button>
      </div>
    </Dialog>
  );
}
