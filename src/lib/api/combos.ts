import { cacheLife } from "next/cache";
import { apiGet, RETRY_SOON } from "./client";
import type { ComboCard, ComboDetail } from "@/types/api";

/**
 * Combo offers. The API only returns combos a student can buy right now
 * (turned on, started, not past the deadline, every course in it published).
 * Cached for a few minutes, like the courses.
 */

/** Every combo on offer, newest first. */
export async function getCombos(): Promise<ComboCard[]> {
  "use cache";
  const res = await apiGet<{ data?: ComboCard[] }>("/combos", { query: { per_page: 50 } });
  if (!res?.data) {
    cacheLife(RETRY_SOON);
    return [];
  }
  cacheLife("minutes");
  return res.data;
}

/** One combo with its courses, or null (unknown slug, offer ended, or the API is down). */
export async function getCombo(slug: string): Promise<ComboDetail | null> {
  "use cache";
  const res = await apiGet<{ data?: ComboDetail }>(`/combos/${encodeURIComponent(slug)}`);
  if (!res?.data?.slug) {
    cacheLife(RETRY_SOON);
    return null;
  }
  cacheLife("minutes");
  return res.data;
}
