import { EnrollLink } from "@/components/site/cart/EnrollLink";
import { HeroBackdrop, HeroFacts, type HeroFact } from "@/components/site/common/DarkHero";
import { LinkButton } from "@/components/ui/Button";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { BookIcon, CalendarIcon, WalletIcon, AwardIcon } from "@/components/ui/Icons";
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
  ].filter((f): f is HeroFact => Boolean(f));

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <HeroBackdrop />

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

          <HeroFacts facts={facts} />

          <div className="mt-8 flex flex-wrap gap-3">
            <EnrollLink item={{ kind: "combo", slug: combo.slug }} size="lg" className="uppercase tracking-wide" />
            <LinkButton href="#courses" size="lg" variant="glass">
              See the courses
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
