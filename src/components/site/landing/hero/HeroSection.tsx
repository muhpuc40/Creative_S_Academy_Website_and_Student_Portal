import { HeroContentSlider } from "./HeroContentSlider";
import { HeroCourseSlider } from "./HeroCourseSlider";
import type { HeroMode } from "@/lib/hero";
import type { CourseCard, HeroSlide } from "@/types/api";

type Props = {
  /** Decided by resolveHeroMode() from Website > Hero settings. */
  mode: HeroMode;
  slides: HeroSlide[];
  courses: CourseCard[];
  /** Auto-slide time in ms, or null for no auto-slide. */
  intervalMs: number | null;
};

/** The home page hero: the hero content slider or the course list slider. */
export function HeroSection({ mode, slides, courses, intervalMs }: Props) {
  if (mode === "content") return <HeroContentSlider slides={slides} intervalMs={intervalMs} />;
  return <HeroCourseSlider courses={courses} intervalMs={intervalMs} />;
}
