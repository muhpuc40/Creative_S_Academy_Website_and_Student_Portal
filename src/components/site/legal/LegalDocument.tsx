import { PageHeader } from "@/components/site/common/PageHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { routes, siteConfig } from "@/config/site";
import { breadcrumbJsonLd } from "@/lib/seo";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

type Props = {
  title: string;
  description: string;
  path: string;
  /** e.g. "15 December 2026" */
  updated: string;
  sections: LegalSection[];
};

/** /terms-of-service and /privacy-policy: the header, then the numbered sections. */
export function LegalDocument({ title, description, path, updated, sections }: Props) {
  const crumbs: Crumb[] = [{ label: "Home", href: routes.home }, { label: title }];

  return (
    <>
      <PageHeader crumbs={crumbs} title={title} description={description} />

      <Container className="py-10 sm:py-14">
        <article className="max-w-3xl space-y-10 leading-7 text-muted [&_a]:font-medium [&_a]:text-brand [&_a:hover]:underline [&_p+p]:mt-3 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          <p className="text-sm">Last updated: {updated}</p>
          {sections.map((section, i) => (
            <section key={section.id} id={section.id}>
              <h2 className="text-xl font-semibold text-ink">
                {i + 1}. {section.title}
              </h2>
              <div className="mt-3">{section.body}</div>
            </section>
          ))}
        </article>
      </Container>

      <JsonLd data={breadcrumbJsonLd(crumbs, path)} />
    </>
  );
}

/** The "Contact us" section of both pages. */
export function LegalContact() {
  const { contact } = siteConfig;
  return (
    <ul>
      {contact.email && (
        <li>
          Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
      )}
      {contact.call && (
        <li>
          Phone: <a href={`tel:${contact.call}`}>{contact.call}</a>
        </li>
      )}
      {contact.address && <li>Address: {contact.address}</li>}
    </ul>
  );
}
