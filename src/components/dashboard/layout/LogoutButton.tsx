"use client";

import { useState } from "react";
import { LogOutIcon } from "@/components/ui/Icons";
import { postAuth } from "@/lib/auth/client";

/** Signs out (token ended on Laravel, cookies cleared) and goes to /login with a full reload. */
export function LogoutButton() {
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    await postAuth("logout");
    // Full reload on purpose: drops every cached dashboard page (the student's data) from the browser.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  };

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-60"
    >
      <LogOutIcon className="size-5" /> {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
