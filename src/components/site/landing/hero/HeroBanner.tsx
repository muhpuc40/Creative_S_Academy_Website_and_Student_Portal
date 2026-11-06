import Image from "next/image";
import { BackgroundGlow } from "./BackgroundGlow";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/format";
import { isDarkColor } from "@/lib/hero";
import type { HeroSlide } from "@/types/api";

type Props = {
  slide: HeroSlide;
  /** The first slide loads its images right away and uses the page's h1. */
  first: boolean;
};

/**
 * One full-width slide of the hero content slider (admin: Website > Hero content).
 *
 * Background:
 *  - bg_image            -> the image (cover) with a dark shade on the text side, white text
 *  - bg_color            -> the color; white text on dark colors, dark text on light ones
 *  - both                -> the image on top of the color (the color shows while it loads)
 *  - neither             -> the site's default light background
 */
export function HeroBanner({ slide, first }: Props) {
  const hasBgImage = Boolean(slide.bg_image);
  const hasBackground = hasBgImage || Boolean(slide.bg_color);
  const lightText = hasBgImage || isDarkColor(slide.bg_color);
  const Heading = first ? "h1" : "h2";

  return (
    <div
      className={cn("relative h-full overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24", !hasBackground && "bg-soft")}
      style={slide.bg_color ? { backgroundColor: slide.bg_color } : undefined}
    >
      {slide.bg_image ? (
        <>
          <Image src={slide.bg_image} alt="" fill sizes="100vw" className="object-cover" preload={first} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/50 to-ink/10" />
        </>
      ) : (
        !hasBackground && <BackgroundGlow />
      )}

      <Container className="relative grid items-center gap-10 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <Heading className={cn("text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl", lightText ? "text-white" : "text-ink")}>
            {slide.title}
          </Heading>
          {slide.subtitle && (
            <p className={cn("mx-auto mt-5 max-w-xl text-lg lg:mx-0", lightText ? "text-white/85" : "text-muted")}>{slide.subtitle}</p>
          )}
          {slide.button_text && slide.button_link && (
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <LinkButton href={slide.button_link} size="lg" variant={lightText ? "white" : "primary"}>
                {slide.button_text}
              </LinkButton>
            </div>
          )}
        </div>

        {slide.image && (
          <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl shadow-brand/20">
            <Image src={slide.image} alt={slide.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" preload={first} />
          </div>
        )}
      </Container>
    </div>
  );
}
