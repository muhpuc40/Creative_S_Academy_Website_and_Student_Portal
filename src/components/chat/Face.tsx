"use client";

import { useState } from "react";
import { cn } from "@/lib/format";

const RETRY_SECONDS = [2, 5, 15, 30, 60];

/** One round picture. The first letter shows until it is loaded; when it fails, it is tried again a few times. */
export function Face({ src, name, className }: { src: string | null; name: string; className: string }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const ready = src !== null && loaded === src;

  const failed = () => {
    const wait = RETRY_SECONDS[tries];
    if (wait) setTimeout(() => setTries((n) => n + 1), wait * 1000);
  };

  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-purple/15 font-semibold uppercase text-brand", className)}>
      {!ready && <span aria-hidden>{name.trim().charAt(0) || "?"}</span>}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- small pictures from the Laravel host
        <img key={tries} src={src} alt="" onLoad={() => setLoaded(src)} onError={failed} className={cn("absolute inset-0 size-full object-cover", !ready && "opacity-0")} />
      )}
    </span>
  );
}
