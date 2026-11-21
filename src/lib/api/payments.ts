import { cacheLife } from "next/cache";
import { apiGet, RETRY_SOON } from "./client";
import type { PaymentAccount } from "@/types/student";

/** Where students can send money (GET /api/v1/payment-accounts, Sales > Accounts in the admin). */
export async function getPaymentAccounts(): Promise<PaymentAccount[]> {
  "use cache";
  const res = await apiGet<{ data?: PaymentAccount[] }>("/payment-accounts");
  if (!res) {
    cacheLife(RETRY_SOON);
    return [];
  }
  cacheLife("minutes");
  return res.data ?? [];
}
