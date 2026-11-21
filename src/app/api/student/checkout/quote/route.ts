import { forwardToLaravel } from "@/lib/student/server";
import { checkoutBody } from "../body";

/** POST /api/student/checkout/quote   {combo_id?, items: [{course_id, batch_id, payment_plan}], voucher_code?}  (price preview, writes nothing) */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/checkout/quote", { body: await checkoutBody(request) });
}
