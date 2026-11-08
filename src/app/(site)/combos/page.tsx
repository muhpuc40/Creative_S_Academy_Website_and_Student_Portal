import { ComboCard } from "@/components/site/combos/ComboCard";
import { PageHeader } from "@/components/site/common/PageHeader";
import { NoCourses } from "@/components/site/courses/NoCourses";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { routes, siteConfig } from "@/config/site";
import { getCombos } from "@/lib/api/combos";
import { breadcrumbJsonLd, comboListJsonLd, pageMetadata } from "@/lib/seo";

/** /combos : every combo offer (several courses for one price) a student can buy right now. */

const DESCRIPTION = `Combo offers at ${siteConfig.name}: get several courses together for one lower price, for a limited time.`;

export const metadata = pageMetadata({ title: "Combo offers", description: DESCRIPTION, path: routes.combos });

export default async function CombosPage() {
  const combos = await getCombos();
  const crumbs: Crumb[] = [{ label: "Home", href: routes.home }, { label: "Combo offers" }];

  return (
    <>
      <PageHeader crumbs={crumbs} title="Combo offers" description={DESCRIPTION} />

      <Container className="py-10 sm:py-14">
        {combos.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => (
              <ComboCard key={combo.id} combo={combo} />
            ))}
          </div>
        ) : (
          <NoCourses message="There are no combo offers right now. Check back soon, or pick a course on its own." />
        )}
      </Container>

      <JsonLd data={[breadcrumbJsonLd(crumbs, routes.combos), comboListJsonLd(combos)]} />
    </>
  );
}
