"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { useCarousel } from "@/hooks/useCarousel";
import { cn } from "@/lib/format";

type Props = {
  /** One element per slide. */
  slides: React.ReactNode[];
  /** For the dots: "Show {label}". */
  slideLabels: string[];
  /** Auto-slide time in ms (from Website > Hero settings), or null for no auto-slide. */
  intervalMs: number | null;
  label: string;
  /**
   * "card": slides are cards inside the page width; arrows sit on the card edges, dots below.
   * "full": slides fill the whole width; arrows and dots sit on top of the slide.
   */
  variant: "card" | "full";
  className?: string;
};

/** Shared by both hero sliders (course list and hero content). With one slide: no arrows, dots or auto-slide. */
export function HeroCarousel({ slides, slideLabels, intervalMs, label, variant, className }: Props) {
  const count = slides.length;
  const { trackRef, index, goTo, onScroll, pauseHandlers } = useCarousel({ count, intervalMs });
  const many = count > 1;

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={cn("relative", className)} {...pauseHandlers}>
      <div ref={trackRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth">
        {slides.map((slide, i) => (
          <div
            key={i}
            className="w-full shrink-0 snap-center"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            inert={i !== index}
          >
            {slide}
          </div>
        ))}
      </div>

      {many && variant === "card" && (
        <>
          <Arrow side="left" className="absolute top-[calc(50%-1.5rem)] -left-4 hidden size-12 md:grid xl:-left-6" onClick={() => goTo(index - 1)} />
          <Arrow side="right" className="absolute top-[calc(50%-1.5rem)] -right-4 hidden size-12 md:grid xl:-right-6" onClick={() => goTo(index + 1)} />
          <Dots labels={slideLabels} index={index} goTo={goTo} className="mt-6" />
        </>
      )}

      {/* full-width slides: arrows sit next to the dots, so they never cover the slide text */}
      {many && variant === "full" && (
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
          <Arrow side="left" className="hidden size-9 md:grid" onClick={() => goTo(index - 1)} />
          <Dots labels={slideLabels} index={index} goTo={goTo} />
          <Arrow side="right" className="hidden size-9 md:grid" onClick={() => goTo(index + 1)} />
        </div>
      )}
    </div>
  );
}

function Dots({ labels, index, goTo, className }: { labels: string[]; index: number; goTo: (i: number) => void; className?: string }) {
  return (
    <div className={cn("flex justify-center gap-2", className)}>
      {labels.map((label, i) => (
        <button
          key={i}
          type="button"
          onClick={() => goTo(i)}
          aria-label={`Show ${label}`}
          aria-current={i === index}
          // the dark dot with a light ring stays visible on light and dark slide backgrounds
          className={cn("h-2 rounded-full transition-all", i === index ? "bg-brand-gradient w-8" : "w-2 bg-ink/30 ring-1 ring-white/70 hover:bg-ink/50")}
        />
      ))}
    </div>
  );
}

function Arrow({ side, className, onClick }: { side: "left" | "right"; className?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous slide" : "Next slide"}
      className={cn(
        "z-10 place-items-center rounded-full border border-line bg-white/90 text-ink shadow-lg transition hover:text-brand",
        className,
      )}
    >
      {side === "left" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
    </button>
  );
}
