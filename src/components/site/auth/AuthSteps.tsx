"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { MailIcon, PhoneIcon } from "@/components/ui/Icons";
import { useSecondsLeft } from "@/hooks/useCountdown";
import { cn } from "@/lib/format";
import type { ActiveDevice, CodeOption } from "@/types/auth";
import { AuthField } from "./AuthField";

/* ---------------------------------------------------------------- choose email / SMS */

/** `cooldownUntil`: no new code may be requested before this time; the buttons wait and count down. */
export function ChannelStep({
  options,
  busy,
  cooldownUntil,
  onPick,
}: {
  options: CodeOption[];
  busy: boolean;
  cooldownUntil: number;
  onPick: (channel: CodeOption["channel"]) => void;
}) {
  const left = useSecondsLeft(cooldownUntil);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Where should we send your 6-digit verification code?</p>
      {options.map((o) => {
        const Icon = o.channel === "email" ? MailIcon : PhoneIcon;
        return (
          <button
            key={o.channel}
            type="button"
            disabled={busy || left > 0}
            onClick={() => onPick(o.channel)}
            className="flex w-full items-center gap-3 rounded-xl border border-line px-4 py-3 text-left transition hover:border-brand/40 hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-brand">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">{o.channel === "email" ? "Email" : "SMS"}</span>
              <span className="block text-sm text-muted">{o.masked}</span>
            </span>
          </button>
        );
      })}
      {left > 0 && (
        <p className="text-center text-sm text-muted" aria-live="polite">
          You can request a new code in {left}s.
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- enter the code */

export function CodeStep({
  sentTo,
  debugCode,
  busy,
  error,
  cooldownUntil,
  canChangeMethod,
  onVerify,
  onResend,
  onChangeMethod,
  onTyping,
}: {
  sentTo: string;
  debugCode?: string;
  busy: boolean;
  error?: string;
  cooldownUntil: number;
  canChangeMethod: boolean;
  onVerify: (code: string) => void;
  onResend: () => void;
  onChangeMethod: () => void;
  onTyping: () => void;
}) {
  const [code, setCode] = useState("");
  const left = useSecondsLeft(cooldownUntil);
  const waiting = left > 0;

  return (
    <form
      // POST, never GET: if someone submits before the page's JavaScript loads, nothing ends up in the URL.
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) onVerify(code);
      }}
      className="space-y-5"
    >
      <p className="text-sm text-muted">
        We sent a 6-digit code to <span className="font-medium text-ink">{sentTo}</span>.
      </p>

      {debugCode && <p className="rounded-xl bg-amber-50 px-4 py-2 text-xs text-amber-800">Local test code: {debugCode}</p>}

      <AuthField
        label="Verification code"
        name="code"
        autoFocus
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
          if (error) onTyping();
        }}
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="••••••"
        maxLength={6}
        required
        error={error}
        className="[&_input]:text-center [&_input]:text-xl [&_input]:tracking-[0.5em]"
      />

      <Button type="submit" size="lg" className="w-full" disabled={busy || code.length !== 6}>
        {busy ? "Checking…" : "Verify"}
      </Button>

      {/* Both wait for the same timer: no new code (by any method) until it ends. */}
      <div className="flex items-center justify-between text-sm" aria-live="polite">
        <button type="button" onClick={onResend} disabled={busy || waiting} className={linkClass}>
          {waiting ? `Resend code in ${left}s` : "Resend code"}
        </button>
        {canChangeMethod && (
          <button type="button" onClick={onChangeMethod} disabled={busy || waiting} className={cn(linkClass, "font-normal")}>
            Use another method
          </button>
        )}
      </div>
    </form>
  );
}

const linkClass = "font-medium text-brand hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline";

/* ---------------------------------------------------------------- new password (reset) */

export function NewPasswordStep({
  busy,
  errors,
  onSave,
}: {
  busy: boolean;
  errors: Record<string, string>;
  onSave: (password: string, confirmation: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  return (
    <form
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(password, confirmation);
      }}
      className="space-y-5"
    >
      <AuthField label="New password" name="new_password" type="password" autoComplete="new-password" minLength={8} required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <AuthField
        label="Confirm new password"
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        required
        value={confirmation}
        onChange={(e) => setConfirmation(e.target.value)}
        error={errors.password_confirmation}
      />
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}

/* ---------------------------------------------------------------- device limit */

export function DeviceStep({
  limit,
  devices,
  busy,
  onReplace,
}: {
  limit: number;
  devices: ActiveDevice[];
  busy: boolean;
  onReplace: (id: number) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        You can be signed in on {limit} device{limit === 1 ? "" : "s"} at a time. Sign out one of these to continue here.
      </p>
      {devices.map((d) => (
        <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{d.device_name || "Unknown device"}</span>
            {d.last_used_at && <span className="block text-xs text-muted">Last active {new Date(d.last_used_at).toLocaleDateString()}</span>}
          </span>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => onReplace(d.id)}>
            Sign out
          </Button>
        </div>
      ))}
    </div>
  );
}
