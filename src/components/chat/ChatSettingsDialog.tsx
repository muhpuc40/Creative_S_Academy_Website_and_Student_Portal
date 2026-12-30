"use client";

import { toggleSetting, useChat } from "@/lib/chat/store";
import type { ChatSettings } from "@/types/chat";
import { Dialog } from "./Dialog";
import { SwitchRow } from "./Panel";

const SETTINGS: [keyof ChatSettings, string, string][] = [
  ["show_active", "Active status", "Others see when you have Live chat open"],
  ["show_typing", "Typing", "Others see when you are writing or recording"],
  ["show_read", "Read receipts", "Others see when you have read their messages"],
];

/** What others see of the student. */
export function ChatSettingsDialog({ onClose }: { onClose: () => void }) {
  const { settings, error } = useChat();

  return (
    <Dialog title="Chat settings" onClose={onClose}>
      <div className="-mx-2">
        {SETTINGS.map(([key, label, hint]) => (
          <SwitchRow key={key} label={label} hint={hint} on={settings[key]} onToggle={() => void toggleSetting(key)} className="flex w-full items-center gap-4 rounded-xl px-2 py-3 text-left text-sm font-medium hover:bg-soft" />
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </Dialog>
  );
}
