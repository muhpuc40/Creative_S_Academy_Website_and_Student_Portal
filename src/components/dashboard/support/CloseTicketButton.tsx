"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { sendStudent } from "@/lib/student/client";

/** Closes the ticket for good (asks first). */
export function CloseTicketButton({ ticketNo }: { ticketNo: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const close = async () => {
    if (busy || !window.confirm("Close this ticket? You can't reply to it after that; for a new question, open a new ticket.")) return;
    setBusy(true);
    const result = await sendStudent(`support/tickets/${encodeURIComponent(ticketNo)}/close`, "POST", {});
    setBusy(false);
    if (result.ok) router.refresh();
    else window.alert(result.message);
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={close} disabled={busy}>
      {busy ? "Closing…" : "Close ticket"}
    </Button>
  );
}
