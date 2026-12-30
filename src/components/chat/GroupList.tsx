"use client";

import { useState } from "react";
import { BellOffIcon, PinIcon, SlidersIcon } from "@/components/ui/Icons";
import { groupPreview, listTime, typingText } from "@/lib/chat/text";
import { loadGroups, openGroup, useChat } from "@/lib/chat/store";
import { cn } from "@/lib/format";
import type { ChatGroup } from "@/types/chat";
import { ChatSettingsDialog } from "./ChatSettingsDialog";
import { Face } from "./Face";

/** The student's groups: pinned ones first, then the newest activity. */
export function GroupList() {
  const { groups, failed, groupId, typists } = useChat();
  const [settings, setSettings] = useState(false);
  const [filter, setFilter] = useState("");
  const q = filter.trim().toLowerCase();
  const shown = (groups ?? []).filter((g) => g.name.toLowerCase().includes(q));

  return (
    <section aria-label="Groups" className={cn("flex w-full shrink-0 flex-col border-line md:flex md:w-72 md:border-r xl:w-80", groupId !== null && "max-md:hidden")}>
      <div className="flex items-center gap-1 p-3">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search groups…"
          aria-label="Search groups"
          className="block h-10 min-w-0 flex-1 rounded-xl bg-soft px-3.5 text-sm text-ink placeholder:text-muted focus:outline-2 focus:outline-brand"
        />
        <button type="button" onClick={() => setSettings(true)} aria-label="Chat settings" title="Chat settings" className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
          <SlidersIcon />
        </button>
        {settings && <ChatSettingsDialog onClose={() => setSettings(false)} />}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups === null && !failed && <Skeleton />}
        {failed && (
          <div className="px-4 py-10 text-center text-sm text-muted">
            <p>Your groups couldn&apos;t be loaded.</p>
            <button type="button" onClick={() => void loadGroups()} className="mt-2 font-semibold text-brand hover:underline">
              Try again
            </button>
          </div>
        )}
        {groups && !shown.length && (
          <p className="px-6 py-10 text-center text-sm text-muted">{groups.length ? "No group matches your search." : "You are not in a group yet. The academy adds you to your batch's group."}</p>
        )}
        <ul>
          {shown.map((group) => (
            <GroupRow key={group.id} group={group} open={group.id === groupId} typing={typingText(typists, group.id)} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function GroupRow({ group, open, typing }: { group: ChatGroup; open: boolean; typing: string }) {
  return (
    <li>
      <button type="button" onClick={() => void openGroup(group.id)} aria-current={open} className={cn("flex w-full items-center gap-3 px-3 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand", open ? "bg-soft" : "hover:bg-soft/60")}>
        <Face src={group.picture} name={group.name} className="size-11 text-base" />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">{group.name}</span>
            {group.last_message && <span className={cn("shrink-0 text-xs", group.unread ? "font-semibold text-brand" : "text-muted")}>{listTime(group.last_message.created_at)}</span>}
          </span>
          <span className="mt-0.5 flex items-center justify-between gap-2">
            <span className={cn("truncate text-xs", typing ? "font-medium text-emerald-600" : "text-muted")}>{typing || groupPreview(group)}</span>
            <span className="flex shrink-0 items-center gap-1 text-muted">
              {group.is_muted && <BellOffIcon className="size-3.5" aria-hidden={false} role="img" aria-label="Muted" />}
              {group.is_pinned && <PinIcon className="size-3.5" aria-hidden={false} role="img" aria-label="Pinned chat" />}
              {group.mentioned && (
                <span className="bg-brand-gradient grid size-5 place-items-center rounded-full text-xs font-semibold text-white" title="You were mentioned">
                  @
                </span>
              )}
              {group.unread > 0 && (
                <span className={cn("grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold text-white", group.is_muted ? "bg-slate-500 dark:text-night" : "bg-brand-gradient")}>
                  {group.unread > 99 ? "99+" : group.unread}
                </span>
              )}
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}

function Skeleton() {
  return (
    <div className="space-y-1 px-3" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 py-3">
          <span className="size-11 rounded-full bg-soft" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-2/3 rounded bg-soft" />
            <span className="block h-3 w-1/2 rounded bg-soft" />
          </span>
        </div>
      ))}
    </div>
  );
}
