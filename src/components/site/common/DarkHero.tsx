import type { BookIcon } from "@/components/ui/Icons";

/** Shared pieces of the dark top band on the course and combo pages (CourseHero, ComboHero). */

export type HeroFact = { icon: typeof BookIcon; label: string; value: string };

/** Brand glows + a faint grid behind the band. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-brand/30 blur-3xl" />
      <div className="absolute -bottom-48 right-1/4 size-[26rem] rounded-full bg-brand-purple/30 blur-3xl" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
    </div>
  );
}

/** The row of small fact tiles (start date, duration, courses ...). Nothing when there are none. */
export function HeroFacts({ facts }: { facts: HeroFact[] }) {
  if (facts.length === 0) return null;

  return (
    <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10 backdrop-blur">
          <dt className="flex items-center gap-1.5 text-xs text-white/60">
            <Icon className="size-3.5" /> {label}
          </dt>
          <dd className="mt-1 font-heading text-base font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
