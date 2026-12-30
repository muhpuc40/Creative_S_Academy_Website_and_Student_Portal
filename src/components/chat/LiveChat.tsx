"use client";

import { useEffect } from "react";
import { MessagesIcon } from "@/components/ui/Icons";
import { startChat, stopChat, useChat } from "@/lib/chat/store";
import { Conversation } from "./Conversation";
import { GroupList } from "./GroupList";

/**
 * Live chat: the groups on the left, the open conversation on the right; on phones one at a time. It fills the
 * space under the topbar, so only the lists inside it scroll. /dashboard/live-chat?group=5 opens a group.
 */
export function LiveChat() {
  const { groupId } = useChat();

  useEffect(() => {
    startChat();
    return stopChat;
  }, []);

  return (
    <div className="-m-4 flex h-[calc(100dvh-4rem)] overflow-hidden bg-surface sm:m-0 sm:h-[calc(100dvh-7rem)] sm:rounded-2xl sm:border sm:border-line lg:h-[calc(100dvh-8rem)]">
      <GroupList />
      {groupId ? (
        <Conversation key={groupId} />
      ) : (
        <div className="hidden flex-1 place-items-center bg-page md:grid">
          <div className="text-center text-sm text-muted">
            <MessagesIcon className="mx-auto mb-3 size-10 text-brand/50" strokeWidth={1.5} />
            Choose a group to read its messages.
          </div>
        </div>
      )}
    </div>
  );
}
