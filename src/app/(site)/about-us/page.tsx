import { PageHeader } from "@/components/site/common/PageHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { buttonClasses, LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowRightIcon, ChatIcon, ClipboardIcon, ClockIcon, LiveIcon, MapPinIcon, PlayIcon, UsersIcon } from "@/components/ui/Icons";
import { routes, siteConfig } from "@/config/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/** /about-us : who we are, our mission and vision, how we teach, and when support is open. */

const { name, tagline, contact } = siteConfig;

const DESCRIPTION = `${name} is a professional skill development academy: practical, industry-ready skills through hands-on training and expert instructors.`;

export const metadata = pageMetadata({ title: "About Us", description: DESCRIPTION, path: routes.about });

const WAYS = [
  { icon: PlayIcon, title: "Recorded lessons", text: "Learn at your own pace, any time." },
  { icon: LiveIcon, title: "Live classes", text: "Learn directly from instructors and ask questions in real time." },
  { icon: ClipboardIcon, title: "Practical projects", text: "Apply what you learn to real work." },
  { icon: UsersIcon, title: "Workshops and seminars", text: "Focused sessions on specific skills and topics." },
  { icon: ChatIcon, title: "Instructor support", text: "Guidance from people working in the industry." },
  { icon: MapPinIcon, title: "Offline training", text: "Classroom-based learning at our own facilities." },
];

const crumbs: Crumb[] = [{ label: "Home", href: routes.home }, { label: "About us" }];

export default function AboutPage() {
  return (
    <>
      <PageHeader crumbs={crumbs} title={`About ${name}`} description={tagline} />

      <Container className="py-10 sm:py-14">
        <div className="max-w-3xl space-y-10 leading-7 text-muted [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_p+p]:mt-3">
          <section>
            <h2>Who we are</h2>
            <div className="mt-3">
              <p>
                {name} is a professional skill development academy. We help people build practical, industry-ready
                skills through hands-on training, expert instructors and continuous professional growth.
              </p>
              <p>
                We believe learning should lead to real work. That&apos;s why we focus on doing, not just knowing: real
                projects, live guidance and skills you can use from day one.
              </p>
            </div>
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            <section className="rounded-2xl border border-line bg-soft p-6">
              <h2>Our mission</h2>
              <div className="mt-3">
                <p>
                  To make quality professional education accessible to everyone through practical learning,
                  industry-focused training, guidance from expert instructors and new ways of teaching.
                </p>
                <p>
                  We bridge the gap between theory and the real workplace, helping learners turn knowledge into skills
                  they can use.
                </p>
              </div>
            </section>
            <section className="rounded-2xl border border-line bg-soft p-6">
              <h2>Our vision</h2>
              <div className="mt-3">
                <p>
                  To become a trusted and recognized skill development academy that empowers individuals, supports
                  career growth, encourages creativity and innovation, and helps build a skilled workforce across many
                  industries.
                </p>
                <p>
                  As industries change, we&apos;ll keep growing our programs and teaching methods to stay useful to our
                  learners.
                </p>
              </div>
            </section>
          </div>

          <section>
            <h2>How we teach</h2>
            <p className="mt-3">Learning at {name} goes beyond video lessons:</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {WAYS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-brand">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-6">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2>We&apos;re here to help</h2>
            <div className="mt-3">
              <p className="flex gap-2">
                <ClockIcon className="mt-1.5 size-4 shrink-0 text-brand" />
                <span>
                  Our support team is available <strong className="font-semibold text-ink">Saturday to Thursday, 10:00 AM – 6:00 PM</strong>{" "}
                  (Bangladesh time). We&apos;re closed on Fridays.
                </span>
              </p>
              <p>Online learning materials are available 24/7. Live classes and workshops follow their own published schedules.</p>
              {(contact.email || contact.call) && (
                <p>
                  Reach us at{" "}
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="font-medium text-brand hover:underline">
                      {contact.email}
                    </a>
                  )}
                  {contact.email && contact.call && " or "}
                  {contact.call && (
                    <a href={`tel:${contact.call}`} className="font-medium text-brand hover:underline">
                      {contact.call}
                    </a>
                  )}
                  .
                </p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href={routes.courses}>
                Browse courses <ArrowRightIcon className="size-4" />
              </LinkButton>
              {contact.email && (
                <a href={`mailto:${contact.email}`} className={buttonClasses("outline")}>
                  Contact us
                </a>
              )}
            </div>
          </section>
        </div>
      </Container>

      <JsonLd data={breadcrumbJsonLd(crumbs, routes.about)} />
    </>
  );
}
