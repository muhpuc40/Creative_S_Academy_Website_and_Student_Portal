"use client";

import { useSyncExternalStore } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import { getThemeChoice, onThemeChange, setThemeChoice, type ThemeChoice } from "@/lib/theme";
import { Card } from "./Card";

const OPTIONS: { value: ThemeChoice; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "Same as my device", Icon: MonitorIcon },
];

/** Light, dark, or follow the device. Saved in this browser; the top-bar button changes the same setting. */
export function AppearanceCard() {
  // the choice lives on <html>; null while drawn on the server (nothing marked until the page is live)
  const choice = useSyncExternalStore(onThemeChange, getThemeChoice, () => null);

  return (
    <Card title="Appearance" subtitle="Saved in this browser.">
      <div role="radiogroup" aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
        {OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={choice === value}
            onClick={() => setThemeChoice(value)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition",
              choice === value ? "border-brand bg-soft text-ink ring-2 ring-brand/20" : "border-line text-muted hover:border-brand/40 hover:text-ink",
            )}>
            <Icon className="size-5 shrink-0" />
            {label}
          </button>
        ))}
      </div>
    </Card>
  );
}
