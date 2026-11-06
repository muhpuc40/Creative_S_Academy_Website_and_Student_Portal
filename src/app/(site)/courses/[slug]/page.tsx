import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseGrid } from "@/components/site/courses/CourseGrid";
import { StickyEnrollBar } from "@/components/site/course/StickyEnrollBar";
import { Batches } from "@/components/site/course/details/Batches";
import { CourseFaq } from "@/components/site/course/details/CourseFaq";
import { CourseHero } from "@/components/site/course/details/CourseHero";
import { CourseSkeleton } from "@/components/site/course/details/CourseSkeleton";
import { Curriculum } from "@/components/site/course/details/Curriculum";
import { EnrollCard } from "@/components/site/course/details/EnrollCard";
import { LearningOutcomes } from "@/components/site/course/details/LearningOutcomes";
import { PaymentPlan } from "@/components/site/course/details/PaymentPlan";
import { Reviews } from "@/components/site/course/details/Reviews";
import { SectionNav, type PageSection } from "@/components/site/course/details/SectionNav";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes, siteConfig } from "@/config/site";
import { getAllCourses, getCourse, getCourses } from "@/lib/api/courses";
import { courseTotals, metaDescription } from "@/lib/course";
import { breadcrumbJsonLd, courseJsonLd, pageMetadata } from "@/lib/seo";
import type { CourseDetail } from "@/types/api";

/**
 * /courses/{slug} : one course with everything about it.
 *
 * Every published course is prerendered at build time (complete, for search engines); a course
 * added later is rendered on its first visit and then cached like the others (see getCourse).
 * The slug is URL data, so the content sits in <Suspense>: navigating to a course shows the
 * skeleton at once instead of waiting. An unknown slug shows the 404 page.
 * The share image is in ./opengraph-image.tsx.
 */

/** Used when the API is not reachable at build time (Next needs at least one value). */
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const courses = await getAllCourses();
  return courses.length > 0 ? courses.map((course) => ({ slug: course.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

async function findCourse(slug: string): Promise<CourseDetail | null> {
  return slug === PLACEHOLDER_SLUG ? null : getCourse(slug);
}

const describe = (course: CourseDetail) =>
  metaDescription(course.description, `${course.title} at ${siteConfig.name}: live classes, recorded lessons, projects and a certificate.`);

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const course = await findCourse((await params).slug);
  if (!course) return { title: "Course not found", robots: { index: false, follow: true } };

  // image: null -> the share image comes from ./opengraph-image.tsx
  return pageMetadata({ title: course.title, description: describe(course), path: routes.course(course), image: null });
}

export default function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  return (
    <Suspense fallback={<CourseSkeleton />}>
      <Course params={params} />
    </Suspense>
  );
}

async function Course({ params }: { params: PageProps<"/courses/[slug]">["params"] }) {
  const course = await findCourse((await params).slug);
  if (!course) notFound();

  const totals = courseTotals(course);
  const crumbs: Crumb[] = [
    { label: "Home", href: routes.home },
    { label: "Courses", href: routes.courses },
    ...(course.category ? [{ label: course.category.name, href: routes.category(course.category.slug) }] : []),
    { label: course.title },
  ];

  const hasReviews = course.rating.count > 0 && course.reviews.length > 0;
  const sections: PageSection[] = [
    course.learning_outcomes.length > 0 && { id: "outcomes", label: "What you'll learn" },
    course.curriculum.length > 0 && { id: "curriculum", label: "Curriculum" },
    course.upcoming_batches.length > 0 && { id: "batches", label: "Batches" },
    course.price && { id: "payment", label: "Fee" },
    hasReviews && { id: "reviews", label: "Reviews" },
    course.faqs.length > 0 && { id: "faq", label: "FAQ" },
  ].filter((s): s is PageSection => Boolean(s));

  return (
    <>
      <CourseHero course={course} totals={totals} crumbs={crumbs} />

      <Container className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* the enroll card: under the hero on phones; on wide screens it overlaps the hero and stays in view */}
        <aside className="mt-6 lg:col-start-2 lg:row-start-1 lg:-mt-72 lg:pb-12">
          <div className="lg:sticky-under-nav lg:[--sticky-gap:1.5rem]">
            <EnrollCard course={course} totals={totals} />
          </div>
        </aside>

        <div className="min-w-0 pb-6 lg:col-start-1 lg:row-start-1">
          <SectionNav sections={sections} />
          {course.learning_outcomes.length > 0 && <LearningOutcomes outcomes={course.learning_outcomes} />}
          {course.curriculum.length > 0 && <Curriculum stages={course.curriculum} totals={totals} />}
          {course.upcoming_batches.length > 0 && <Batches batches={course.upcoming_batches} />}
          {course.price && <PaymentPlan price={course.price} plan={course.payment_plan} />}
          {hasReviews && <Reviews rating={course.rating} reviews={course.reviews} />}
          {course.faqs.length > 0 && <CourseFaq faqs={course.faqs} />}
        </div>
      </Container>

      <RelatedCourses course={course} />

      {/* phones and tablets: price + Enroll stay at the bottom of the screen */}
      <div className="lg:hidden">
        <StickyEnrollBar course={course} />
      </div>

      <JsonLd data={[courseJsonLd(course, describe(course)), breadcrumbJsonLd(crumbs, routes.course(course))]} />
    </>
  );
}

/** Up to 4 other courses of the same category. */
async function RelatedCourses({ course }: { course: CourseDetail }) {
  if (!course.category) return null;
  const courses = (await getCourses({ categoryId: course.category.id, perPage: 5 })).filter((c) => c.id !== course.id).slice(0, 4);
  if (courses.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="bg-soft py-14">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="related-title" className="text-2xl font-bold text-ink">
            More {course.category.name} courses
          </h2>
          <LinkButton href={routes.category(course.category.slug)} variant="outline" size="sm">
            View all
          </LinkButton>
        </div>
        <CourseGrid courses={courses} />
      </Container>
    </section>
  );
}
