"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BellIcon, CloseIcon } from "@/components/ui/Icons";
import { neverAsked, turnOnPush } from "@/lib/notifications/push";
import { useNotifications } from "@/lib/notifications/store";

const DISMISSED = "csa_push_prompt"; // localStorage: "Not now" was clicked on this browser

function dismissedHere(): boolean {
  try {
    return localStorage.getItem(DISMISSED) === "1";
  } catch {
    return false;
  }
}

/**
 * Dashboard home: asks once per browser to turn on browser notifications, only if this browser
 * can show them and the student was never asked. "Not now" hides it here for good (the
 * notifications page and the bell still offer it).
 */
export function PushPrompt() {
  const { push } = useNotifications();
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (hidden || push !== "off" || !neverAsked() || dismissedHere()) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      // private mode: hidden for this visit only
    }
    setHidden(true);
  };

  const turnOn = async () => {
    setBusy(true);
    setError(await turnOnPush());
    setBusy(false);
  };

  return (
    <section className="relative flex flex-wrap items-center gap-4 rounded-2xl border border-brand/20 bg-soft p-5 pr-12">
      <span className="bg-brand-gradient grid size-10 shrink-0 place-items-center rounded-xl text-white">
        <BellIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink">Don&apos;t miss a class or a result</h3>
        <p className="mt-0.5 text-sm text-muted">Turn on browser notifications for payments, live classes, results and course access, even when this site is closed.</p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={turnOn} disabled={busy}>
          {busy ? "Turning on…" : "Turn on"}
        </Button>
        <Button size="sm" variant="outline" onClick={dismiss} disabled={busy}>
          Not now
        </Button>
      </div>
      <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
        <CloseIcon className="size-4" />
      </button>
    </section>
  );
}
