import { getMe } from "@/lib/auth/session";
import { NotificationBell } from "./NotificationBell";

/** The bell with its badge from GET me (the same request as the account badge). Render inside <Suspense>. */
export async function BellLoader() {
  const me = await getMe();
  return <NotificationBell initial={me?.notifications ?? { unread: 0, push_available: false, push_enabled: false }} />;
}
