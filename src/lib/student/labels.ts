import type { InstallmentStatus, OrderStatus, Payment, TicketStatus } from "@/types/student";

type Badge = { label: string; className: string };

const green = "bg-green-50 text-green-700 ring-green-600/20";
const amber = "bg-amber-50 text-amber-800 ring-amber-600/20";
const blue = "bg-blue-50 text-blue-700 ring-blue-600/20";
const grey = "bg-slate-100 text-slate-600 ring-slate-500/20";
const red = "bg-red-50 text-red-700 ring-red-600/20";

export const orderBadge: Record<OrderStatus, Badge> = {
  pending: { label: "Waiting for payment", className: amber },
  partially_paid: { label: "Partly paid", className: blue },
  paid: { label: "Paid", className: green },
  expired: { label: "Expired", className: grey },
  cancelled: { label: "Cancelled", className: grey },
};

export const dueBadge: Record<InstallmentStatus, Badge> = {
  unpaid: { label: "Not paid", className: amber },
  pending: { label: "Being verified", className: blue },
  paid: { label: "Paid", className: green },
  cancelled: { label: "Cancelled", className: grey },
};

export const paymentBadge: Record<Payment["status"], Badge> = {
  pending: { label: "Being verified", className: blue },
  verified: { label: "Verified", className: green },
  rejected: { label: "Rejected", className: red },
};

export const badgeClass = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

/** "bKash", "Dutch-Bangla Bank", or "Cash" when an account has no provider name. */
export function methodName(method: string, provider: string | null): string {
  if (provider) return provider;
  return method === "cash" ? "Cash" : method === "bank" ? "Bank transfer" : "Mobile banking";
}

/** A support ticket, in the student's words: open = waiting for support, answered = support replied. */
export const ticketBadge: Record<TicketStatus, Badge> = {
  open: { label: "Waiting for reply", className: amber },
  answered: { label: "Answered", className: green },
  closed: { label: "Closed", className: grey },
};
