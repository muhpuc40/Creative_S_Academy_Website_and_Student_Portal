"use client";

import { useState } from "react";
import { AuthField } from "@/components/site/auth/AuthField";
import { Button } from "@/components/ui/Button";
import type { FieldErrors } from "@/lib/auth/client";
import { sendStudent } from "@/lib/student/client";
import { Card, FormNote } from "./Card";

const EMPTY = { current_password: "", password: "", password_confirmation: "" };

/** Current password + new one twice. Laravel signs out every other device; this one stays signed in. */
export function PasswordCard() {
  const [fields, setFields] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setFields((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (fields.password !== fields.password_confirmation) return setErrors({ password_confirmation: "The two new passwords don't match." });
    setBusy(true);
    setNote(null);
    const result = await sendStudent<{ message: string }>("account/password", "PUT", fields);
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      setNote({ ok: false, text: Object.keys(result.errors).length ? "Please check the fields." : result.message });
      return;
    }
    setErrors({});
    setFields(EMPTY);
    setNote({ ok: true, text: "Password changed. Your other devices are signed out." });
  };

  return (
    <Card title="Password" subtitle="After a change, every other device is signed out.">
      <form onSubmit={save} className="space-y-4">
        {/* the three fields and the button on one row on wide screens */}
        <div className="grid items-start gap-4 md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_auto]">
          <AuthField
            label="Current password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            value={fields.current_password}
            onChange={set("current_password")}
            error={errors.current_password}
            required
          />
          <AuthField
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={fields.password}
            onChange={set("password")}
            error={errors.password}
            hint="8+ characters, letters and numbers."
            required
            minLength={8}
          />
          <AuthField
            label="Repeat new password"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            value={fields.password_confirmation}
            onChange={set("password_confirmation")}
            error={errors.password_confirmation}
            required
          />
          <Button type="submit" disabled={busy} className="justify-self-start xl:mt-7">
            {busy ? "Changing…" : "Change password"}
          </Button>
        </div>
        <FormNote note={note} />
      </form>
    </Card>
  );
}
