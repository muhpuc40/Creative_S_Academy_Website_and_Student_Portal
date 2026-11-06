"use client";

import { useEffect, useState } from "react";

type Props = {
  /** ISO date-time the countdown runs to */
  to: string;
  label: string;
};

// ms per unit, and how many of it fit in the next bigger unit (days have no limit)
const UNITS = [
  { label: "Days", ms: 86_400_000, max: Infinity },
  { label: "Hours", ms: 3_600_000, max: 24 },
  { label: "Min", ms: 60_000, max: 60 },
  { label: "Sec", ms: 1_000, max: 60 },
];

/**
 * "Enrollment closes in 03 : 12 : 45 : 09". It ticks in the browser only (the page is cached),
 * and it hides itself once the time has passed.
 */
export function Countdown({ to, label }: Props) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(to).getTime();
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [to]);

  if (left === 0) return null;

  const parts = UNITS.map(({ label, ms, max }) => ({
    label,
    value: left === null ? "--" : String(Math.floor(left / ms) % max).padStart(2, "0"),
  }));

  return (
    <div className="rounded-xl bg-soft p-3">
      <p className="text-center text-xs font-semibold uppercase tracking-wide text-brand-purple">{label}</p>
      <div className="mt-2 grid grid-cols-4 gap-2 text-center" role="timer" aria-live="off">
        {parts.map((part) => (
          <div key={part.label} className="rounded-lg bg-white py-1.5 shadow-sm">
            <p className="font-heading text-xl font-bold tabular-nums text-ink">{part.value}</p>
            <p className="text-[0.65rem] font-medium uppercase text-muted">{part.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
