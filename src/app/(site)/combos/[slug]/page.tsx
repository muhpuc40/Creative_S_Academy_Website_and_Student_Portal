import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ComboCourses } from "@/components/site/combos/ComboCourses";
import { ComboEnrollCard } from "@/components/site/combos/ComboEnrollCard";
import { ComboHero } from "@/components/site/combos/ComboHero";
import { PriceBreakdown } from "@/components/site/combos/PriceBreakdown";
import { StickyEnrollBar } from "@/components/site/course/StickyEnrollBar";
import { CourseSkeleton } from "@/components/site/course/details/CourseSkeleton";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { routes, siteConfig } from "@/config/site";
import { getCombo, getCombos } from "@/lib/api/combos";
import { metaDescription } from "@/lib/course";
import { comboOffer } from "@/lib/offer";
import { breadcrumbJsonLd, comboJsonLd, pageMetadata } from "@/lib/seo";
import type { ComboDetail } from "@/types/api";

/**
 * /combos/{slug} : one combo offer, built like the course page: the hero, the combo card
 * (price, deadline countdown, Enroll), the courses inside (each links to its full page)
 * and the price breakdown. Only what the API sends; no other combos.
 * A combo that ended or is unknown shows the 404 page.
 */

/** Used when the API is not reachable at build time (Next needs at least one value). */
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const combos = await getCombos();
  return combos.length > 0 ? combos.map((combo) => ({ slug: combo.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

async function findCombo(slug: string): Promise<ComboDetail | null> {
  return slug === PLACEHOLDER_SLUG ? null : getCombo(slug);
}

const describe = (combo: ComboDetail) =>
  metaDescription(combo.description, `${combo.title} at ${siteConfig.name}: ${combo.courses.map((c) => c.title).join(", ")}, together for one price.`);

export async function generateMetadata({ params }: PageProps<"/combos/[slug]">): Promise<Metadata> {
  const combo = await findCombo((await params).slug);
  if (!combo) return { title: "Combo not found", robots: { index: false, follow: true } };

  return pageMetadata({
    title: combo.title,
    description: describe(combo),
    path: routes.combo(combo),
    ...(combo.thumbnail && { image: { url: combo.thumbnail, alt: combo.title } }),
  });
}

export default function ComboPage({ params }: PageProps<"/combos/[slug]">) {
  return (
    <Suspense fallback={<CourseSkeleton />}>
      <Combo params={params} />
    </Suspense>
  );
}

async function Combo({ params }: { params: PageProps<"/combos/[slug]">["params"] }) {
  const combo = await findCombo((await params).slug);
  if (!combo) notFound();

  const crumbs: Crumb[] = [{ label: "Home", href: routes.home }, { label: "Combo offers", href: routes.combos }, { label: combo.title }];

  return (
    <>
      <ComboHero combo={combo} crumbs={crumbs} />

      <Container className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* the combo card: under the hero on phones; on wide screens it overlaps the hero and stays in view */}
        <aside className="mt-6 lg:col-start-2 lg:row-start-1 lg:-mt-72 lg:pb-12">
          <div className="lg:sticky-under-nav lg:[--sticky-gap:1.5rem]">
            <ComboEnrollCard combo={combo} />
          </div>
        </aside>

        <div className="min-w-0 pb-10 lg:col-start-1 lg:row-start-1">
          <ComboCourses courses={combo.courses} />
          <PriceBreakdown combo={combo} />
        </div>
      </Container>

      {/* phones and tablets: price + Enroll stay at the bottom of the screen */}
      <div className="lg:hidden">
        <StickyEnrollBar offer={comboOffer(combo)} />
      </div>

      <JsonLd data={[comboJsonLd(combo, describe(combo)), breadcrumbJsonLd(crumbs, routes.combo(combo))]} />
    </>
  );
}
