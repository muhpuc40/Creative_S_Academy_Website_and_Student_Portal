"use client";

import { useState } from "react";
import { useChat } from "@/lib/chat/store";
import type { OpenDialog } from "./Conversation";
import { AddMember } from "./AddMember";
import { EditGroup } from "./EditGroup";
import { FoundMessages } from "./FoundMessages";
import { GroupInfo } from "./GroupInfo";
import { GroupPermissions } from "./GroupPermissions";

export type PanelView = "info" | "edit" | "permissions" | "add" | "media" | "starred";

/** Group info and what opens from it. */
export function GroupPanel({ onClose, onDialog }: { onClose: () => void; onDialog: OpenDialog }) {
  const { detail } = useChat();
  const [view, setView] = useState<PanelView>("info");
  const back = () => setView("info");

  if (!detail) return null;
  if (view === "edit" && detail.can.edit_info) return <EditGroup group={detail} onBack={back} />;
  if (view === "permissions" && detail.can.manage) return <GroupPermissions onBack={back} />;
  if (view === "add" && detail.can.add_members) return <AddMember onBack={back} />;
  if (view === "media" || view === "starred") return <FoundMessages key={view} starred={view === "starred"} onBack={back} onClose={onClose} onDialog={onDialog} />;
  return <GroupInfo group={detail} onView={setView} onClose={onClose} />;
}
