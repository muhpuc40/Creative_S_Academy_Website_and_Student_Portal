import { CategoryCourses } from "@/components/site/landing/courses/CategoryCourses";
import { HeroSection } from "@/components/site/landing/hero/HeroSection";
import { CtaBanner } from "@/components/site/landing/static/CtaBanner";
import { Faq } from "@/components/site/landing/static/Faq";
import { HowItWorks } from "@/components/site/landing/static/HowItWorks";
import { Testimonials } from "@/components/site/landing/static/Testimonials";
import { WhyChooseUs } from "@/components/site/landing/static/WhyChooseUs";
import { PopupManager } from "@/components/site/popups/PopupManager";
import { JsonLd } from "@/components/shared/JsonLd";
import { siteConfig } from "@/config/site";
import { getCourses, getCoursesByCategory } from "@/lib/api/courses";
import { getHomeData } from "@/lib/api/home";
import { resolveHeroMode, sliderInterval } from "@/lib/hero";
import { organizationJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({ title: `${siteConfig.name} | ${siteConfig.tagline}`, absoluteTitle: true, path: "/" });

/**
 * Landing page. All data is cached (see lib/api), so the page is served
 * from the prerendered shell and refreshed in the background.
 *
 * Order: hero -> courses by category -> static sections -> (footer from the layout)
 * The hero (course list or hero content slider) is chosen in the admin panel: Website > Hero settings.
 */
export default async function HomePage() {
  const [home, groups] = await Promise.all([getHomeData(), getCoursesByCategory()]);
  const heroMode = resolveHeroMode(home.display, home.hero.slides);
  // the course list is only fetched when the hero shows it
  const heroCourses = heroMode === "courses" ? await getCourses({ perPage: 50 }) : [];

  return (
    <>
      <HeroSection mode={heroMode} slides={home.hero.slides} courses={heroCourses} intervalMs={sliderInterval(home.display)} />
      <CategoryCourses groups={groups} />
      <WhyChooseUs />
      <HowItWorks />
      <Testimonials />
      <Faq />
      <CtaBanner />
      <PopupManager {...home.popups} />
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
    </>
  );
}
