import { forwardToLaravel } from "@/lib/student/server";
import { checkoutBody } from "../body";

/** POST /api/student/checkout/order   same body as the quote; creates the order (201 { data: order }). */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/checkout/order", { body: await checkoutBody(request) });
}
