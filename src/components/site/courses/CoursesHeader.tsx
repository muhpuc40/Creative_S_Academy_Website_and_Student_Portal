import { BackgroundGlow } from "@/components/site/landing/hero/BackgroundGlow";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";

type Props = {
  crumbs: Crumb[];
  title: string;
  description?: string;
};

/**
 * Top band of /courses. It leaves room for the fixed navbar and the category tabs
 * floating under it (var(--nav-h) + 5rem, see CategoryBar).
 */
export function CoursesHeader({ crumbs, title, description }: Props) {
  return (
    <section className="relative overflow-hidden bg-soft pb-10 pt-[calc(var(--nav-h)+5rem)] sm:pb-12">
      <BackgroundGlow />
      <Container className="relative">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-muted">{description}</p>}
      </Container>
    </section>
  );
}
