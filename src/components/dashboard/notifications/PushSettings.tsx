"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BellIcon, CheckIcon } from "@/components/ui/Icons";
import { useNotifications } from "@/lib/notifications/store";
import { turnOffPush, turnOnPush } from "@/lib/notifications/push";

const IOS_STEPS = "On iPhone or iPad: tap Share, then “Add to Home Screen”, and open Creative S Academy from your Home Screen to turn notifications on.";
const BLOCKED_STEPS = "Notifications are blocked for this site. Click the icon left of the address bar, allow Notifications, then reload this page.";

/** "Turn on" / "Turn off" with a busy state and the error, shared by the row and the card. */
function usePushAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<string | null>) => {
    setBusy(true);
    setError(null);
    setError(await action());
    setBusy(false);
  };

  return { busy, error, turnOn: () => run(turnOnPush), turnOff: () => run(turnOffPush) };
}

/** Inside the bell: a slim row inviting to turn on browser notifications (nothing once it's on). */
export function PushRow() {
  const { push } = useNotifications();
  const { busy, error, turnOn } = usePushAction();

  if (push === "off") {
    return (
      <div className="border-b border-line bg-soft/60 px-4 py-3">
        <div className="flex items-center gap-3">
          <BellIcon className="size-4 shrink-0 text-brand" />
          <p className="flex-1 text-xs text-ink">Get these in your browser too, even when this site is closed.</p>
          <Button size="sm" onClick={turnOn} disabled={busy} className="h-8 px-3 text-xs">
            {busy ? "Turning on…" : "Turn on"}
          </Button>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>
    );
  }
  if (push === "blocked" || push === "ios-install") {
    return <p className="border-b border-line bg-soft/60 px-4 py-3 text-xs text-muted">{push === "blocked" ? BLOCKED_STEPS : IOS_STEPS}</p>;
  }
  return null;
}

/** On the notifications page: browser notifications for this browser, with every state explained. */
export function PushSettingsCard() {
  const { push } = useNotifications();
  const { busy, error, turnOn, turnOff } = usePushAction();

  if (push === "unknown") return <div className="h-24 animate-pulse rounded-2xl bg-surface" aria-hidden />;
  if (push === "unavailable") return null;

  const text = {
    unsupported: "This browser can't show notifications. Chrome, Edge, Firefox and Safari can.",
    "ios-install": IOS_STEPS,
    blocked: BLOCKED_STEPS,
    off: "Get payments, live classes, results, course access and chat messages on this device, even when this site is closed.",
    on: "You'll get notifications on this device, even when this site is closed.",
  }[push];

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-5">
      <span className={push === "on" ? "grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600" : "grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-brand"}>
        {push === "on" ? <CheckIcon className="size-5" /> : <BellIcon className="size-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink">Browser notifications{push === "on" ? ": on" : push === "blocked" ? ": blocked" : ""}</h3>
        <p className="mt-0.5 text-sm text-muted">{text}</p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
      {push === "off" && (
        <Button size="sm" onClick={turnOn} disabled={busy}>
          {busy ? "Turning on…" : "Turn on"}
        </Button>
      )}
      {push === "on" && (
        <Button size="sm" variant="outline" onClick={turnOff} disabled={busy}>
          {busy ? "Turning off…" : "Turn off"}
        </Button>
      )}
    </section>
  );
}
