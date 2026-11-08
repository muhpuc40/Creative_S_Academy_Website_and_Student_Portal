import { BackgroundGlow } from "@/components/site/landing/hero/BackgroundGlow";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/format";

type Props = {
  crumbs: Crumb[];
  title: string;
  description?: string;
  /** leave room for the category tabs floating under the navbar (/courses, see CategoryBar) */
  tabs?: boolean;
};

/** Top band of a list page (/courses, /combos): breadcrumbs, title and a short description. */
export function PageHeader({ crumbs, title, description, tabs = false }: Props) {
  return (
    <section className={cn("relative overflow-hidden bg-soft pb-10 sm:pb-12", tabs ? "pt-[calc(var(--nav-h)+5rem)]" : "pt-[calc(var(--nav-h)+2.5rem)]")}>
      <BackgroundGlow />
      <Container className="relative">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-muted">{description}</p>}
      </Container>
    </section>
  );
}
