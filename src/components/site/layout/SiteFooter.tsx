import { cacheLife } from "next/cache";
import { Logo } from "@/components/shared/Logo";
import { Container } from "@/components/ui/Container";
import { SmartLink } from "@/components/ui/SmartLink";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/Icons";
import { socialPlatform } from "@/components/ui/SocialIcons";
import { developer, routes, siteConfig } from "@/config/site";
import type { Category } from "@/types/api";

export function SiteFooter({ categories }: { categories: Category[] }) {
  const { contact, social } = siteConfig;
  const socialLinks = Object.entries(social).filter(([, href]) => href);

  return (
    <footer className="border-t border-line bg-soft">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm leading-relaxed text-muted">
            {siteConfig.description}
          </p>
          {socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {socialLinks.map(([name, href]) => {
                const { label, Icon } = socialPlatform(name);
                return (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="grid size-8 place-items-center rounded-full border border-line bg-white text-muted transition hover:border-brand hover:text-brand">
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <FooterColumn title="Explore">
          <FooterLink href={routes.about}>About us</FooterLink>
          <FooterLink href={siteConfig.certificateSite}>
            Verify a certificate
          </FooterLink>
          <FooterLink href={routes.login}>Student login</FooterLink>
          <FooterLink href={routes.login}>Affiliate login</FooterLink>
          <FooterLink href={routes.login}>Instructor login</FooterLink>
          <FooterLink href={routes.login}>MarketPlace</FooterLink>
          <FooterLink href={routes.register}>Create an account</FooterLink>
        </FooterColumn>

        <FooterColumn title="Categories">
          {categories.length === 0 && (
            <li className="text-sm text-muted">Coming soon</li>
          )}
          {categories.slice(0, 6).map((c) => (
            <FooterLink key={c.id} href={routes.category(c.slug)}>
              {c.name}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Contact">
          {contact.email && (
            <li className="flex items-center gap-2 text-sm text-muted">
              <MailIcon className="size-4 shrink-0 text-brand" />
              <a href={`mailto:${contact.email}`} className="hover:text-brand">
                {contact.email}
              </a>
            </li>
          )}
          {contact.call && (
            <li className="flex items-center gap-2 text-sm text-muted">
              <PhoneIcon className="size-4 shrink-0 text-brand" />
              <a href={`tel:${contact.call}`} className="hover:text-brand">
                {contact.call}
              </a>
            </li>
          )}
          {contact.telephone && (
            <li className="flex items-center gap-2 text-sm text-muted">
              <PhoneIcon className="size-4 shrink-0 text-brand" />
              <a href={`tel:${contact.telephone}`} className="hover:text-brand">
                {contact.telephone}
              </a>
            </li>
          )}
          {contact.address && (
            <li className="flex items-center gap-2 text-sm text-muted">
              <MapPinIcon className="size-4 shrink-0 text-brand" />
              {contact.address}
            </li>
          )}
        </FooterColumn>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>
            © <CopyrightYear /> {siteConfig.name}. All rights reserved.
          </p>
          <p className="flex gap-4">
            <SmartLink href={routes.terms} className="hover:text-brand">Terms of Service</SmartLink>
            <SmartLink href={routes.privacy} className="hover:text-brand">Privacy Policy</SmartLink>
          </p>
          <p>
            Developed By{" "}
            <SmartLink href={routes.developer} className="font-medium text-ink hover:text-brand">{developer.name}</SmartLink>
          </p>
        </Container>
      </div>
    </footer>
  );
}

// Cache Components needs `new Date()` inside a cached scope; refreshed daily.
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wider text-ink">
        {title}
      </h3>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <SmartLink
        href={href}
        className="text-sm text-muted transition hover:text-brand">
        {children}
      </SmartLink>
    </li>
  );
}
