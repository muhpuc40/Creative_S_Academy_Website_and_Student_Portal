import Image from "next/image";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { AwardIcon, GlobeIcon, MapPinIcon } from "@/components/ui/Icons";
import { SmartLink } from "@/components/ui/SmartLink";
import { LinkedinIcon } from "@/components/ui/SocialIcons";
import { developer, routes, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** /developer : who built this website (linked from the footer). */

const DESCRIPTION = `Meet ${developer.name}, the developer of the ${siteConfig.name} website.`;

export const metadata = pageMetadata({ title: "Developer", description: DESCRIPTION, path: routes.developer });

export default function DeveloperPage() {
  return (
    <Container className="pb-10 pt-[calc(var(--nav-h)+2.5rem)] sm:pb-14 sm:pt-[calc(var(--nav-h)+3.5rem)]">
      <article className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-[2fr_3fr]">
        <div className="relative aspect-square bg-soft sm:aspect-[4/3] md:aspect-auto md:min-h-[31rem]">
          <Image
            src={developer.photo}
            alt={developer.name}
            fill
            sizes="(min-width: 1024px) 410px, (min-width: 768px) 40vw, 100vw"
            className="object-cover object-[50%_55%] sm:object-[50%_35%] md:object-center"
            loading="eager"
          />
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">{developer.name}</h1>
          <p className="mt-1 font-semibold text-brand">{developer.role}</p>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <MapPinIcon className="size-4 shrink-0 text-brand" />
            {developer.location}
          </p>

          <p className="mt-6 leading-7 text-muted">
            {developer.name} designed and developed the {siteConfig.name} website, where students find courses, enroll
            and learn online.
          </p>

          <div className="mt-6 flex gap-4 border-t border-line pt-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-brand">
              <AwardIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold text-ink">Education</h2>
              <p className="mt-1 text-sm leading-6 text-muted">{developer.education}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <SmartLink href={developer.portfolio} className={buttonClasses("primary")}>
              <GlobeIcon className="size-4" /> Portfolio
            </SmartLink>
            <SmartLink href={developer.linkedin} className={buttonClasses("outline")}>
              <LinkedinIcon className="size-4" /> LinkedIn
            </SmartLink>
          </div>
        </div>
      </article>
    </Container>
  );
}
