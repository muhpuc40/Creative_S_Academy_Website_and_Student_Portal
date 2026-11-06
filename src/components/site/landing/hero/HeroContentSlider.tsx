"use client";

import { HeroBanner } from "./HeroBanner";
import { HeroCarousel } from "./HeroCarousel";
import type { HeroSlide } from "@/types/api";

/**
 * Hero "hero content" mode: the slides from Website > Hero content, full width,
 * each with its own background. The auto-slide time comes from Website > Hero settings.
 */
export function HeroContentSlider({ slides, intervalMs }: { slides: HeroSlide[]; intervalMs: number | null }) {
  return (
    <section>
      <HeroCarousel
        label="Highlights"
        variant="full"
        intervalMs={intervalMs}
        slideLabels={slides.map((s) => s.title)}
        slides={slides.map((slide, i) => (
          <HeroBanner key={slide.id || i} slide={slide} first={i === 0} />
        ))}
      />
    </section>
  );
}
