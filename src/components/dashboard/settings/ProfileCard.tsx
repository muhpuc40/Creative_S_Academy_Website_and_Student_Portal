"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthField } from "@/components/site/auth/AuthField";
import { Button } from "@/components/ui/Button";
import type { FieldErrors } from "@/lib/auth/client";
import { sendStudent } from "@/lib/student/client";
import { Card, FormNote } from "./Card";

const MAX_BYTES = 2 * 1024 * 1024;

type Props = { name: string; email: string; phone: string | null; avatar: string | null };

/** Photo and name. Email and phone are shown read-only (they are the login IDs). */
export function ProfileCard({ name, email, phone, avatar }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(name);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  // a chosen photo shows at once from a temporary browser URL, freed when it's replaced or the page closes
  const showPreview = (next: File | null) => {
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return next ? URL.createObjectURL(next) : null;
    });
  };
  useEffect(() => () => setPreview((old) => (old && URL.revokeObjectURL(old), null)), []);

  const shown = preview ?? (removed ? null : avatar);

  const choose = (picked: File | undefined) => {
    setNote(null);
    if (!picked) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) return setErrors({ avatar: "Use a JPG, PNG or WebP photo." });
    if (picked.size > MAX_BYTES) return setErrors({ avatar: "The photo must be 2 MB or smaller." });
    setErrors({});
    setFile(picked);
    showPreview(picked);
    setRemoved(false);
  };

  const remove = () => {
    setFile(null);
    showPreview(null);
    setRemoved(true);
    setNote(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote(null);
    const form = new FormData();
    form.set("name", value);
    if (file) form.set("avatar", file);
    else if (removed) form.set("remove_avatar", "1");

    const result = await sendStudent<{ message: string }>("account/profile", "POST", form);
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      setNote({ ok: false, text: result.message });
      return;
    }
    // the preview / removal stays as shown until the refreshed page brings the saved photo
    setErrors({});
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    setNote({ ok: true, text: "Profile saved." });
    router.refresh(); // the topbar shows the new name / photo
  };

  return (
    <Card title="Profile" subtitle="Your name and photo, as your instructors and our team see them.">
      <form onSubmit={save} className="space-y-5">
        {/* photo + name on the left, email + phone on the right (stacked below lg) */}
        <div className="grid gap-x-6 gap-y-4 lg:grid-cols-[2fr_3fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="bg-brand-gradient grid size-16 shrink-0 place-items-center overflow-hidden rounded-full text-xl font-semibold uppercase text-white">
                {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the Laravel host */}
                {shown ? <img src={shown} alt="" className="size-full object-cover" /> : value.trim().charAt(0)}
              </span>
              <div className="space-y-1">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                    {shown ? "Change photo" : "Upload photo"}
                  </Button>
                  {shown && (
                    <Button variant="white" size="sm" onClick={remove} className="text-red-600 hover:bg-red-50">
                      Remove
                    </Button>
                  )}
                </div>
                <p className={errors.avatar ? "text-xs text-red-600" : "text-xs text-muted"}>{errors.avatar ?? "JPG, PNG or WebP, up to 2 MB."}</p>
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => choose(e.target.files?.[0])} />
            </div>
            <AuthField label="Name" name="name" value={value} onChange={(e) => setValue(e.target.value)} error={errors.name} required maxLength={120} />
          </div>

          <div className="space-y-4 lg:pt-20">
            <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
              <AuthField label="Email" name="email" value={email} readOnly disabled />
              <AuthField label="Phone" name="phone" value={phone ?? ""} readOnly disabled />
            </div>
            <p className="-mt-2 text-xs text-muted">Used to log in. Contact us to change it.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </Button>
          <FormNote note={note} />
        </div>
      </form>
    </Card>
  );
}
