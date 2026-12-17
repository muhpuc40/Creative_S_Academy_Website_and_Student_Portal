import { cacheLife } from "next/cache";
import { apiGet, RETRY_SOON } from "./client";
import type { CertificateView } from "@/types/api";

/**
 * One certificate for its public page, or null (unknown token, or the API is down).
 * Cached for about a minute: a name the admin corrects shows up soon after.
 */
export async function getCertificate(token: string): Promise<CertificateView | null> {
  "use cache";
  if (!/^[a-z0-9]{20}$/.test(token)) return null;   // the API's token format: no request for anything else

  const res = await apiGet<{ data?: CertificateView }>(`/certificates/${token}`);
  if (!res?.data?.certificate_no) {
    cacheLife(RETRY_SOON);
    return null;
  }
  cacheLife("minutes");
  return res.data;
}
