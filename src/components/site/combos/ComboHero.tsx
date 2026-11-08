import { LinkButton } from "@/components/ui/Button";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { BookIcon, CalendarIcon, WalletIcon, AwardIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { plural } from "@/lib/course";
import { formatDate, formatTaka } from "@/lib/format";
import { savePercent } from "@/lib/offer";
import type { ComboDetail } from "@/types/api";

/**
 * Dark top band of a combo page, like the course page's. On wide screens its right side
 * stays empty: the combo card (ComboEnrollCard) sits there, overlapping the band.
 */
export function ComboHero({ combo, crumbs }: { combo: ComboDetail; crumbs: Crumb[] }) {
  const save = savePercent(combo.price);
  const ends = formatDate(combo.ends_at);
  const facts = [
    { icon: BookIcon, label: "Courses", value: String(combo.courses.length) },
    { icon: WalletIcon, label: "Total value", value: formatTaka(combo.price.courses_total) },
    combo.price.you_save > 0 && { icon: AwardIcon, label: "You save", value: formatTaka(combo.price.you_save) },
    ends && { icon: CalendarIcon, label: "Offer ends", value: ends },
  ].filter((f): f is { icon: typeof BookIcon; label: string; value: string } => Boolean(f));

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {/* brand glows + a faint grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-48 right-1/4 size-[26rem] rounded-full bg-brand-purple/30 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <Container className="relative grid gap-10 pb-12 pt-[calc(var(--nav-h)+2.5rem)] lg:min-h-[26rem] lg:grid-cols-[minmax(0,1fr)_24rem] lg:pb-16">
        <div>
          <Breadcrumbs items={crumbs} tone="light" />

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">Combo offer</span>
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{plural(combo.courses.length, "course")}</span>
            {save > 0 && <span className="rounded-full bg-green-500/15 px-3 py-1 text-green-300 ring-1 ring-green-400/30">Save {save}%</span>}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{combo.title}</h1>

          {combo.description && <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-relaxed text-white/75 sm:text-lg">{combo.description}</p>}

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

          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href={routes.enrollCombo(combo)} size="lg" className="uppercase tracking-wide">
              Enroll now
            </LinkButton>
            <LinkButton href="#courses" size="lg" variant="glass">
              See the courses
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
