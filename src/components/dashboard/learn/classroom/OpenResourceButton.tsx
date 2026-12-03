"use client";

import { useRouter } from "next/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { DownloadIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";

/**
 * Opens a course resource in a new tab (through /resources/{id}/open, which counts it as done).
 * Afterwards this page reloads its data, so the tick shows.
 */
export function OpenResourceButton({ itemId, done, size = "sm" }: { itemId: number; done: boolean; size?: "sm" | "md" }) {
  const router = useRouter();

  return (
    <a
      href={routes.resourceOpen(itemId)}
      target="_blank"
      rel="noopener"
      onClick={() => {
        if (!done) window.setTimeout(() => router.refresh(), 2500);
      }}
      className={buttonClasses(done ? "outline" : "primary", size)}
    >
      <DownloadIcon className="size-4" /> Open
    </a>
  );
}
