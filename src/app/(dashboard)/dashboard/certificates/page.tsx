import { Suspense } from "react";
import { LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { CertificateSheet } from "@/components/site/certificate/CertificateSheet";
import { buttonClasses, LinkButton } from "@/components/ui/Button";
import { ArrowUpRightIcon, AwardIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDate } from "@/lib/format";
import { studentGet } from "@/lib/student/server";
import type { MyCertificate } from "@/types/student";

/**
 * /dashboard/certificates : the student's certificates (a completed, fully paid course), newest
 * first, two to a row. Each opens its public page, where it can be downloaded and shared.
 */
export const metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="Certificates" subtitle="Certificates for the courses you've completed." />
      <Suspense fallback={<CertificatesSkeleton />}>
        <Certificates />
      </Suspense>
    </div>
  );
}

async function Certificates() {
  const res = await studentGet("/certificates");
  if (res.status !== 200) return <LoadError />;
  const certificates = (res.data.data ?? []) as MyCertificate[];

  if (certificates.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-soft text-brand">
          <AwardIcon className="size-6" />
        </span>
        <p className="mt-4 font-semibold text-ink">No certificates yet</p>
        <p className="mt-1 text-sm text-muted">Finish a course to earn your certificate. It shows up here the moment it&apos;s ready.</p>
        <LinkButton href={routes.myCourses} className="mt-5">
          My courses
        </LinkButton>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {certificates.map((certificate) => (
        <li key={certificate.certificate_no}>
          <CertificateCard certificate={certificate} />
        </li>
      ))}
    </ul>
  );
}

function CertificateCard({ certificate }: { certificate: MyCertificate }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-3 sm:p-4">
      <CertificateSheet html={certificate.html} />
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="font-semibold text-ink">{certificate.course}</h3>
        <p className="mt-1 text-sm text-muted">Completed {formatDate(certificate.completed_on)}</p>
        <a
          href={certificate.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("outline", "sm", "mt-4 self-start")}
        >
          View certificate <ArrowUpRightIcon className="size-4" />
        </a>
      </div>
    </article>
  );
}

function CertificatesSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-line bg-surface p-4">
          <div className="aspect-[297/210] animate-pulse rounded-lg bg-soft" />
          <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-soft" />
          <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-soft" />
        </div>
      ))}
    </div>
  );
}
