import { formatDateTime } from "@/lib/format";

/** Why the Join link could not open the class (GET /classes/{id}/join sends ?join=reason here). */
const MESSAGES: Record<string, string> = {
  too_early: "This class hasn't opened yet. You can join 15 minutes before it starts.",
  ended: "This class has already ended.",
  cancelled: "This class was cancelled.",
  no_link: "The meeting link isn't ready yet. Please try again in a moment.",
  payment_locked: "Pay your next installment to join this class.",
  not_enrolled: "You aren't enrolled in this class.",
  inactive: "This class isn't available.",
  not_found: "We couldn't find that class.",
};

export async function JoinNotice({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const reason = typeof params.join === "string" ? params.join : null;
  if (!reason) return null;

  const opens = reason === "too_early" && typeof params.opens === "string" ? formatDateTime(params.opens) : null;
  const message = opens
    ? `This class hasn't opened yet. You can join from ${opens}.`
    : (MESSAGES[reason] ?? "You can't join this class right now. Please try again.");

  return (
    <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
      {message}
    </p>
  );
}
