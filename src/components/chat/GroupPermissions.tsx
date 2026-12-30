"use client";

import { togglePermission, useChat } from "@/lib/chat/store";
import type { ChatPermissions } from "@/types/chat";
import { Panel, SwitchRow } from "./Panel";

const LABELS: [keyof ChatPermissions, string][] = [
  ["members_can_send", "Send messages"],
  ["members_can_edit_info", "Edit name, picture and description"],
  ["members_can_add", "Add members"],
  ["members_can_pin", "Pin messages"],
];

/** What ordinary members may do. Saved at once. */
export function GroupPermissions({ onBack }: { onBack: () => void }) {
  const { detail } = useChat();

  return (
    <Panel title="Group permissions" back onClose={onBack}>
      <p className="px-5 pb-1 pt-4 text-xs font-medium text-muted">Members can</p>
      {LABELS.map(([key, label]) => (
        <SwitchRow key={key} label={label} on={detail?.permissions[key] === true} onToggle={() => void togglePermission(key)} />
      ))}
    </Panel>
  );
}
