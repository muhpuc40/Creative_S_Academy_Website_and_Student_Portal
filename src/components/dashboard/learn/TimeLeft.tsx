"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** 93_784_000 ms -> "1d 2h", 7_500_000 -> "2h 5m", 754_000 -> "12:34" */
export function formatLeft(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * The time left until `to`, ticking in the browser ("2d 4h", "3h 12m", then "12:45").
 * With `refreshAtEnd`, the page reloads its data when it reaches zero (e.g. the Join button
 * appears, or the exam paper), but only if it was counting down when the page opened.
 */
export function TimeLeft({ to, refreshAtEnd = false, className }: { to: string; refreshAtEnd?: boolean; className?: string }) {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(to).getTime();
    const counting = target > Date.now();
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setLeft(ms);
      if (ms === 0) {
        window.clearInterval(timer);
        if (counting && refreshAtEnd) router.refresh();
      }
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, [to, refreshAtEnd, router]);

  // the server can't know the browser's clock: "--" until it has ticked once
  return (
    <span className={className} role="timer" aria-live="off">
      {left === null ? "--" : formatLeft(left)}
    </span>
  );
}

/**
 * A live class's clock: "Starts in 12:34", then "Live now · ends in 45:12". When the class ends,
 * the page reloads its data (it then shows the attendance and the recording).
 */
export function ClassClock({ startsAt, endsAt }: { startsAt: string; endsAt: string }) {
  const router = useRouter();
  const [now, setNow] = useState<number | null>(null);
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();

  useEffect(() => {
    const running = Date.now() < end;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= end) {
        window.clearInterval(timer);
        if (running) router.refresh();
      }
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, [end, router]);

  if (now === null) return <span className="text-muted">--</span>;
  if (now < start) {
    return (
      <span role="timer" aria-live="off">
        Starts in <span className="font-semibold text-ink tabular-nums">{formatLeft(start - now)}</span>
      </span>
    );
  }
  return (
    <span role="timer" aria-live="off">
      <span className="font-semibold text-red-600">Live now</span> · ends in{" "}
      <span className="font-semibold text-ink tabular-nums">{formatLeft(Math.max(0, end - now))}</span>
    </span>
  );
}
