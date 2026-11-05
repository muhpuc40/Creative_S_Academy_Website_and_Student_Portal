import { HeroBanner } from "./HeroBanner";
import { HeroCourseSlider } from "./HeroCourseSlider";
import type { CourseCard, HeroContent } from "@/types/api";

/**
 * Hero decides what to show:
 *  1. The admin set a hero (title/image) in the API  -> HeroBanner
 *  2. No hero from the API                           -> default design: slider of all courses
 */
export function HeroSection({ hero, courses }: { hero: HeroContent | null; courses: CourseCard[] }) {
  if (hero) return <HeroBanner hero={hero} />;
  return <HeroCourseSlider courses={courses} />;
}
