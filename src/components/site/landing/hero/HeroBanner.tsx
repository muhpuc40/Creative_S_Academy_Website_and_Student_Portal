import Image from "next/image";
import { BackgroundGlow } from "./BackgroundGlow";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/site";
import type { HeroContent } from "@/types/api";

/** Hero driven by the API: title, subtitle, image and a button. */
export function HeroBanner({ hero }: { hero: HeroContent }) {
  return (
    <section className="relative overflow-hidden bg-soft pb-16 pt-28 sm:pt-32 lg:pb-24">
      <BackgroundGlow />
      <Container className="relative grid items-center gap-10 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl font-bold leading-tight text-ink sm:text-5xl lg:text-6xl">{hero.title}</h1>
          {hero.subtitle && <p className="mx-auto mt-5 max-w-xl text-lg text-muted lg:mx-0">{hero.subtitle}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <LinkButton href={hero.button_link ?? routes.courses} size="lg">
              {hero.button_text ?? "Explore courses"}
            </LinkButton>
          </div>
        </div>

        {hero.image && (
          <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl shadow-brand/20">
            <Image src={hero.image} alt={hero.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" preload />
          </div>
        )}
      </Container>
    </section>
  );
}
