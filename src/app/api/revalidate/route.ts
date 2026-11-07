import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { CACHE_TAGS } from "@/lib/api/client";

/**
 * POST /api/revalidate   Authorization: Bearer <REVALIDATE_SECRET>   {"tags": ["courses"]}
 *
 * Called by Laravel (App\Support\WebsiteCache) after the admin saves courses, hero slides or
 * popups. The tagged API data is dropped, so the next visitor gets fresh data at once.
 * Only the tags in CACHE_TAGS are accepted.
 */

const KNOWN_TAGS: string[] = Object.values(CACHE_TAGS);

export async function POST(request: Request) {
  if (!authorized(request.headers.get("authorization"))) {
    return Response.json({ message: "Unauthorized." }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const asked = body && typeof body === "object" && "tags" in body && Array.isArray(body.tags) ? body.tags : [];
  const tags = asked.filter((tag): tag is string => typeof tag === "string" && KNOWN_TAGS.includes(tag));
  if (tags.length === 0) {
    return Response.json({ message: `Send "tags" with one or more of: ${KNOWN_TAGS.join(", ")}.` }, { status: 400 });
  }

  // expire: 0 -> never serve the old data again; the next request fetches it fresh
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  return Response.json({ revalidated: tags });
}

/** Compares the secret in constant time (no hints from response timing). No secret set = always refused. */
function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
