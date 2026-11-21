/**
 * The checkout fields Laravel accepts, and nothing else, from the browser's JSON.
 * Laravel validates every value again (courses, batches, combo, voucher, prices).
 */
export async function checkoutBody(request: Request): Promise<Record<string, unknown>> {
  const raw: unknown = await request.json().catch(() => null);
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const items = Array.isArray(data.items)
    ? data.items.slice(0, 20).map((row) => {
        const item = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
        return { course_id: item.course_id, batch_id: item.batch_id, payment_plan: item.payment_plan };
      })
    : [];

  return {
    combo_id: data.combo_id ?? null,
    items,
    voucher_code: typeof data.voucher_code === "string" && data.voucher_code.trim() ? data.voucher_code.trim() : null,
  };
}
