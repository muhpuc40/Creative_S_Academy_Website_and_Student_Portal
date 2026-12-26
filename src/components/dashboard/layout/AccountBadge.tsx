import { getCurrentStudent } from "@/lib/auth/session";

/** The signed-in student's photo (or initial) + name in the topbar. Reads the session: render inside <Suspense>. */
export async function AccountBadge() {
  const student = await getCurrentStudent();
  return <Badge name={student?.name ?? null} avatar={student?.avatar ?? null} />;
}

/** Same badge while loading (no name yet), so the topbar doesn't jump. */
export function Badge({ name, avatar = null }: { name: string | null; avatar?: string | null }) {
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-sm font-medium text-ink sm:block">{name ?? ""}</span>
      <span className="bg-brand-gradient grid size-9 place-items-center overflow-hidden rounded-full text-sm font-semibold uppercase text-white" aria-label={name ? `Signed in as ${name}` : "Your account"}>
        {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the Laravel host */}
        {avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : name ? name.trim().charAt(0) : ""}
      </span>
    </div>
  );
}
