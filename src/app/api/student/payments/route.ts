import { forwardToLaravel } from "@/lib/student/server";

/**
 * POST /api/student/payments   {order_id, installment_ids[], amount, method, payment_account_id,
 * provider, sender_account, trx_id, note}
 * Only these fields are passed on; Laravel checks the dues, the amount and the TrxID again.
 */
export async function POST(request: Request) {
  const raw: unknown = await request.json().catch(() => null);
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  return forwardToLaravel(request, "/payments", {
    body: {
      order_id: data.order_id,
      installment_ids: Array.isArray(data.installment_ids) ? data.installment_ids.slice(0, 50) : [],
      amount: data.amount,
      method: data.method,
      payment_account_id: data.payment_account_id ?? null,
      provider: data.provider ?? null,
      sender_account: data.sender_account ?? null,
      trx_id: data.trx_id ?? null,
      note: data.note ?? null,
    },
  });
}
