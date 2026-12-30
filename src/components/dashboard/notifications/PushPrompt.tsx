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

  // Phone: icon + title on top, the text full width under them, then the two buttons side by side
  // across the card. From sm up: icon | title over text | buttons, in one row.
  return (
    <section className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 rounded-2xl border border-brand/20 bg-soft p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 sm:p-5 sm:pr-12">
      <span className="bg-brand-gradient grid size-10 shrink-0 place-items-center rounded-xl text-white sm:row-span-2">
        <BellIcon className="size-5" />
      </span>

      <h3 className="pr-8 font-semibold leading-snug text-ink sm:self-end sm:pr-0">Don&apos;t miss a class or a result</h3>

      <div className="col-span-2 mt-3 sm:col-span-1 sm:col-start-2 sm:mt-0.5 sm:self-start">
        <p className="text-sm text-muted">
          Turn on browser notifications for payments, live classes, results, course access and chat messages, even when this site is closed.
        </p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="col-span-2 mt-4 grid grid-cols-2 gap-2 sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:flex">
        <Button size="sm" onClick={turnOn} disabled={busy}>
          {busy ? "Turning on…" : "Turn on"}
        </Button>
        <Button size="sm" variant="outline" onClick={dismiss} disabled={busy}>
          Not now
        </Button>
      </div>

      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink sm:right-3 sm:top-3"
      >
        <CloseIcon className="size-4" />
      </button>
    </section>
  );
}
