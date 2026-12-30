"use client";

import { useEffect, useState } from "react";
import { BellOffIcon, ChevronRightIcon, ImageIcon, LockIcon, LogOutIcon, PencilIcon, PinIcon, PlusIcon, StarIcon } from "@/components/ui/Icons";
import { leaveGroup, loadMembers, removeMember, setRole, toggleMine, useChat } from "@/lib/chat/store";
import { dayName } from "@/lib/chat/text";
import type { ChatGroupDetail, ChatMember } from "@/types/chat";
import { Dialog, dialogButton } from "./Dialog";
import { Face } from "./Face";
import type { PanelView } from "./GroupPanel";
import { Panel, panelInput, panelRow, SwitchRow } from "./Panel";

const icon = "size-5 shrink-0 text-muted";
const small = "h-8 rounded-full border border-line px-3 text-xs font-semibold hover:bg-soft";

/** Picture, name, description, the student's own switches, and the members. */
export function GroupInfo({ group, onView, onClose }: { group: ChatGroupDetail; onView: (view: PanelView) => void; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const created = dayName(group.created_at);

  return (
    <Panel
      title="Group info"
      onClose={onClose}
      action={
        group.can.edit_info && (
          <button type="button" onClick={() => onView("edit")} aria-label="Edit group" title="Edit group" className="grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
            <PencilIcon />
          </button>
        )
      }
    >
      <div className="divide-y-8 divide-page">
        <div className="px-5 py-6 text-center">
          <Face src={group.picture} name={group.name} className="mx-auto size-24 text-3xl" />
          <h3 className="mt-3 break-words text-lg font-semibold">{group.name}</h3>
          <p className="text-sm text-muted">{members(group.members_count)}</p>
          {group.description && <p className="mt-3 whitespace-pre-line break-words text-sm">{group.description}</p>}
        </div>

        <div className="py-1">
          <Row icon={<ImageIcon className={icon} />} label="Media, files and links" onClick={() => onView("media")} />
          <Row icon={<StarIcon className={icon} />} label="Starred messages" onClick={() => onView("starred")} />
          {group.can.manage && <Row icon={<LockIcon className={icon} />} label="Group permissions" onClick={() => onView("permissions")} />}
          <SwitchRow icon={<PinIcon className={icon} />} label="Pin Chat" on={group.is_pinned} onToggle={() => void toggleMine("is_pinned")} />
          <SwitchRow icon={<BellOffIcon className={icon} />} label="Mute" on={group.is_muted} onToggle={() => void toggleMine("is_muted")} />
        </div>

        <div className="py-2">
          {group.can.add_members && (
            <button type="button" onClick={() => onView("add")} className={`${panelRow} font-semibold text-brand`}>
              <PlusIcon className="size-5" /> Add member
            </button>
          )}
          <Members group={group} />
        </div>

        <div className="py-1">
          <button type="button" onClick={() => setLeaving(true)} className={`${panelRow} text-red-600`}>
            <LogOutIcon className="size-5" /> Leave group
          </button>
          <p className="px-5 py-3 text-xs text-muted">Created {created === "Today" || created === "Yesterday" ? created.toLowerCase() : `on ${created}`}</p>
        </div>
      </div>

      {leaving && (
        <Dialog title="Leave group?" onClose={() => setLeaving(false)}>
          <p className="text-sm text-muted">You will no longer see the messages of &ldquo;{group.name}&rdquo;. Someone has to add you again to come back.</p>
          <button
            type="button"
            onClick={() => {
              setLeaving(false);
              void leaveGroup();
            }}
            className={`${dialogButton} mt-5 bg-red-600 text-white hover:opacity-90 dark:text-night`}
          >
            Leave group
          </button>
        </Dialog>
      )}
    </Panel>
  );
}

export const members = (count: number) => `${count} ${count === 1 ? "member" : "members"}`;

function Row({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={panelRow}>
      {icon}
      <span className="flex-1">{label}</span>
      <ChevronRightIcon className="size-4 text-muted" />
    </button>
  );
}

/** Group admins first. A group admin presses a member to change their role or remove them. */
function Members({ group }: { group: ChatGroupDetail }) {
  const { online, version } = useChat();
  const [q, setQ] = useState("");
  const [list, setList] = useState<{ rows: ChatMember[]; next: number | null; failed: boolean } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [removing, setRemoving] = useState<ChatMember | null>(null);
  const active = online[group.id] ?? [];

  // again when the group changed (version) or another name is asked for
  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () =>
        loadMembers(q.trim()).then(
          (page) => current && setList({ rows: page.data, next: page.next_page, failed: false }),
          () => current && setList((old) => old ?? { rows: [], next: null, failed: true }),
        ),
      q ? 300 : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [q, version]);

  const more = async () => {
    if (!list?.next) return;
    const page = await loadMembers(q.trim(), list.next).catch(() => null);
    // not when another name was asked for meanwhile
    if (page) setList((now) => (now === list ? { rows: [...list.rows, ...page.data.filter((m) => !list.rows.some((x) => x.id === m.id))], next: page.next_page, failed: false } : now));
  };

  return (
    <>
      <div className="px-5 py-2">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members…" aria-label="Search members" className={panelInput} />
      </div>
      <ul>
        {list?.rows.map((m) => {
          const isOnline = active.includes(m.id);
          const row = (
            <>
              <span className="relative">
                <Face src={m.avatar} name={m.name} className="size-9 text-sm" />
                {isOnline && <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-surface" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{m.is_me ? "You" : m.name}</span>
                {isOnline && <span className="block text-xs text-muted">online</span>}
              </span>
              {m.role === "admin" && <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">Admin</span>}
            </>
          );
          return (
            <li key={m.id}>
              {group.can.manage ? (
                <button type="button" onClick={() => setOpen(open === m.id ? null : m.id)} aria-expanded={open === m.id} className={`${panelRow} py-2!`}>
                  {row}
                </button>
              ) : (
                <div className="flex items-center gap-3 px-5 py-2 text-sm">{row}</div>
              )}
              {group.can.manage && open === m.id && (
                <div className="flex flex-wrap gap-2 pb-2 pl-17 pr-5">
                  <button
                    type="button"
                    className={small}
                    onClick={() => {
                      setOpen(null);
                      void setRole(m);
                    }}
                  >
                    {m.role === "admin" ? "Dismiss as admin" : "Make group admin"}
                  </button>
                  {!m.is_me && (
                    <button type="button" className={`${small} text-red-600`} onClick={() => setRemoving(m)}>
                      Remove
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {list && !list.rows.length && <p className="px-5 py-4 text-sm text-muted">{list.failed ? "The members couldn't be loaded." : "No member matches."}</p>}
      {list?.next && (
        <button type="button" onClick={() => void more()} className={`${panelRow} font-semibold text-brand`}>
          Show more
        </button>
      )}

      {removing && (
        <Dialog title={`Remove ${removing.name}?`} onClose={() => setRemoving(null)}>
          <p className="text-sm text-muted">They will no longer see this group.</p>
          <button
            type="button"
            onClick={() => {
              setRemoving(null);
              setOpen(null);
              void removeMember(removing);
            }}
            className={`${dialogButton} mt-5 bg-red-600 text-white hover:opacity-90 dark:text-night`}
          >
            Remove
          </button>
        </Dialog>
      )}
    </>
  );
}
