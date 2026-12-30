"use client";

import { useEffect, useState } from "react";
import { saveGroup, showError } from "@/lib/chat/store";
import type { ChatGroupDetail } from "@/types/chat";
import { dialogButton } from "./Dialog";
import { Face } from "./Face";
import { Panel, panelInput } from "./Panel";

const MAX_BYTES = 2 * 1024 * 1024;

export function EditGroup({ group, onBack }: { group: ChatGroupDetail; onBack: () => void }) {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description ?? "");
  const [picture, setPicture] = useState<{ file: File | null; preview: string | null }>({ file: null, preview: group.picture });
  const [saving, setSaving] = useState(false);
  useEffect(() => () => void (picture.file && picture.preview && URL.revokeObjectURL(picture.preview)), [picture]);

  const choose = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return showError("Choose a JPG, PNG or WebP picture.");
    if (file.size > MAX_BYTES) return showError("The picture must be 2 MB or smaller.");
    showError("");
    setPicture({ file, preview: URL.createObjectURL(file) });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = new FormData();
    form.set("name", name.trim());
    form.set("description", description.trim());
    if (picture.file) form.set("picture", picture.file);
    else if (!picture.preview) form.set("remove_picture", "1");
    setSaving(true);
    const saved = await saveGroup(form);
    setSaving(false);
    if (saved) onBack();
  };

  return (
    <Panel title="Edit group" back onClose={onBack}>
      <form onSubmit={(e) => void save(e)} className="space-y-4 p-5">
        <div className="flex items-center gap-4">
          <Face src={picture.preview} name={name} className="size-20 text-2xl" />
          <div className="space-y-1 text-sm font-semibold">
            <label className="block cursor-pointer text-brand focus-within:underline hover:underline">
              {picture.preview ? "Change picture" : "Add a picture"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {picture.preview && (
              <button type="button" onClick={() => setPicture({ file: null, preview: null })} className="block text-muted hover:underline">
                Remove picture
              </button>
            )}
          </div>
        </div>
        <label className="block text-sm font-medium">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className={`${panelInput} mt-1.5`} />
        </label>
        <label className="block text-sm font-medium">
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={4} className={`${panelInput} mt-1.5`} />
        </label>
        <button type="submit" disabled={saving || !name.trim()} className={`${dialogButton} bg-brand-gradient text-white hover:opacity-95`}>
          {saving ? "Saving…" : "Save"}
        </button>
      </form>
    </Panel>
  );
}
