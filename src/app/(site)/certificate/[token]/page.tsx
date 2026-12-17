import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CertificateShare } from "@/components/site/certificate/CertificateShare";
import { CertificateSheet } from "@/components/site/certificate/CertificateSheet";
import { PageHeader } from "@/components/site/common/PageHeader";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { DownloadIcon } from "@/components/ui/Icons";
import { LinkedinIcon } from "@/components/ui/SocialIcons";
import { routes } from "@/config/site";
import { getCertificate } from "@/lib/api/certificates";
import { pageMetadata } from "@/lib/seo";
import type { CertificateView } from "@/types/api";

/**
 * /certificate/{token} : a certificate of completion, for anyone with the link (its QR code
 * opens this page, which is how a certificate is checked). The certificate itself comes from the
 * API (the same template as its PDF). Kept out of search results; an unknown link shows the 404 page.
 */

/** Used at build time only (Next needs at least one value); certificates are drawn when first opened. */
const PLACEHOLDER_TOKEN = "placeholder";

export async function generateStaticParams() {
  return [{ token: PLACEHOLDER_TOKEN }];
}

async function findCertificate(token: string): Promise<CertificateView | null> {
  return token === PLACEHOLDER_TOKEN ? null : getCertificate(token);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-15" -> "15 December 2026" */
function longDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export async function generateMetadata({ params }: PageProps<"/certificate/[token]">): Promise<Metadata> {
  const { token } = await params;
  const certificate = await findCertificate(token);
  if (!certificate) return { title: "Certificate not found", robots: { index: false, follow: false } };

  return pageMetadata({
    title: `${certificate.name}: ${certificate.course} certificate`,
    description: `${certificate.name} completed ${certificate.course} at ${certificate.issuer}.`,
    path: routes.certificate(token),
    noIndex: true,
  });
}

export default function CertificatePage({ params }: PageProps<"/certificate/[token]">) {
  return (
    <Suspense fallback={<CertificateSkeleton />}>
      <Certificate params={params} />
    </Suspense>
  );
}

async function Certificate({ params }: { params: PageProps<"/certificate/[token]">["params"] }) {
  const certificate = await findCertificate((await params).token);
  if (!certificate) notFound();

  const issued = certificate.issued_on.split("-").map(Number);
  const addToLinkedin =
    "https://www.linkedin.com/profile/add?" +
    new URLSearchParams({
      startTask: "CERTIFICATION_NAME",
      name: certificate.course,
      organizationName: certificate.issuer,
      issueYear: String(issued[0]),
      issueMonth: String(issued[1]),
      certUrl: certificate.url,
      certId: certificate.certificate_no,
    }).toString();

  const details: [string, string][] = [
    ["Awarded to", certificate.name],
    ["Course", certificate.course],
    ["Batch", certificate.batch],
    ["Completed on", longDate(certificate.completed_on)],
    ["Certificate no.", certificate.certificate_no],
    ["Issued by", certificate.issuer],
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: routes.home }, { label: "Certificate" }]}
        title={certificate.course}
        description={`Awarded to ${certificate.name} on ${longDate(certificate.completed_on)}`}
      />

      <Container className="grid gap-6 py-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-label="Certificate" className="rounded-2xl border border-line bg-white p-3 shadow-xl shadow-brand/10 sm:p-4">
          <CertificateSheet html={certificate.html} />
        </section>

        <aside className="rounded-2xl border border-line bg-white p-6 shadow-xl shadow-brand/10 lg:sticky-under-nav lg:[--sticky-gap:1.5rem]">
          <h2 className="font-heading text-lg font-semibold text-ink">Certificate details</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-muted">{label}</dt>
                <dd className="text-right font-medium break-words text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <a href={certificate.download_url} className={buttonClasses("primary", "md", "mt-6 w-full")}>
            <DownloadIcon width={18} height={18} /> Download PDF
          </a>
          <a href={addToLinkedin} target="_blank" rel="noopener noreferrer" className={buttonClasses("outline", "md", "mt-3 w-full")}>
            <LinkedinIcon width={16} height={16} /> Add to LinkedIn profile
          </a>

          <CertificateShare url={certificate.url} course={certificate.course} issuer={certificate.issuer} />
        </aside>
      </Container>
    </>
  );
}

function CertificateSkeleton() {
  return (
    <>
      <section className="bg-soft pt-[calc(var(--nav-h)+2.5rem)] pb-10 sm:pb-12">
        <Container>
          <div className="h-4 w-32 animate-pulse rounded bg-line" />
          <div className="mt-4 h-9 w-72 max-w-full animate-pulse rounded bg-line" />
          <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded bg-line" />
        </Container>
      </section>
      <Container className="grid gap-6 py-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="aspect-[297/210] w-full animate-pulse rounded-2xl bg-soft" />
        <div className="h-96 animate-pulse rounded-2xl bg-soft" />
      </Container>
    </>
  );
}
