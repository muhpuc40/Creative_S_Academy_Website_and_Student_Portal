"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { renewAccess } from "@/lib/learn/client";

/**
 * Renew access to a course: makes the renewal order, then opens its payment page.
 * A free renewal extends access at once (the page just reloads). If a renewal order is already
 * waiting for payment, it opens that one.
 */
export function RenewButton({ enrollmentId, label = "Renew access", size = "sm", className }: { enrollmentId: number; label?: string; size?: "sm" | "md"; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function renew() {
    setBusy(true);
    setMessage(null);
    const res = await renewAccess(enrollmentId);

    if (res.ok) {
      const order = res.data as { order_no?: string; status?: string };
      if (order.status === "paid" || !order.order_no) {
        setMessage("Done: your access has been extended.");
        setBusy(false);
        router.refresh();
        return;
      }
      router.push(routes.order({ order_no: order.order_no }));
      return;
    }

    const pending = res.reason === "pending" && typeof res.body.order_no === "string" ? res.body.order_no : null;
    if (pending) {
      router.push(routes.order({ order_no: pending }));
      return;
    }
    setMessage(res.message);
    setBusy(false);
  }

  return (
    <div className={className}>
      <Button size={size} onClick={renew} disabled={busy}>
        {busy ? "Please wait..." : label}
      </Button>
      {message && (
        <p role="status" className="mt-2 text-sm text-muted">
          {message}
        </p>
      )}
    </div>
  );
}
