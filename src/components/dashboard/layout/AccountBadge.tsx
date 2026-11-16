import { getCurrentStudent } from "@/lib/auth/session";

/** The signed-in student's initial + name in the topbar. Reads the session: render inside <Suspense>. */
export async function AccountBadge() {
  const student = await getCurrentStudent();
  return <Badge name={student?.name ?? null} />;
}

/** Same badge while loading (no name yet), so the topbar doesn't jump. */
export function Badge({ name }: { name: string | null }) {
  return (
    <span className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-sm font-medium text-ink sm:block">{name ?? ""}</span>
      <span className="bg-brand-gradient grid size-9 place-items-center rounded-full text-sm font-semibold uppercase text-white" aria-label={name ? `Signed in as ${name}` : "Your account"}>
        {name ? name.trim().charAt(0) : ""}
      </span>
    </span>
  );
}
