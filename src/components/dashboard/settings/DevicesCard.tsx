"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendStudent } from "@/lib/student/client";
import { Card, FormNote } from "./Card";

export type DeviceItem = { id: number; label: string; location: string | null; lastActive: string; current: boolean };

/** Signed-in devices; any other one can be logged out (this device: use Log out in the sidebar). */
export function DevicesCard({ devices }: { devices: DeviceItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const logout = async (id: number) => {
    setBusy(id);
    setNote(null);
    const result = await sendStudent<{ message: string }>("account/devices/logout", "POST", { id });
    setBusy(null);
    if (!result.ok) return setNote({ ok: false, text: result.message });
    setNote({ ok: true, text: "That device is signed out." });
    router.refresh();
  };

  return (
    <Card title="Devices" subtitle="Where you're signed in right now. Log out one you don't use to free a place for a new device.">
      <ul className="divide-y divide-line rounded-xl border border-line">
        {devices.map((device) => (
          <li key={device.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
            {/* one line: Chrome · Windows [This device] · Dhaka, Bangladesh · Last active: 5 min ago */}
            <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-medium text-ink">{device.label}</span>
              {device.current && <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">This device</span>}
              <span className="text-muted">· {device.location ?? "Location unknown"}</span>
              <span className="text-muted">· Last active: {device.lastActive}</span>
            </p>
            {!device.current && (
              <button
                type="button"
                onClick={() => logout(device.id)}
                disabled={busy !== null}
                className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
              >
                {busy === device.id ? "Signing out…" : "Log out"}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <FormNote note={note} />
      </div>
    </Card>
  );
}
