import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseGrid, CourseGridSkeleton } from "@/components/site/courses/CourseGrid";
import { CoursesHeader } from "@/components/site/courses/CoursesHeader";
import { NoCourses } from "@/components/site/courses/NoCourses";
import { CategoryBar } from "@/components/site/layout/CategoryBar";
import { JsonLd } from "@/components/shared/JsonLd";
import type { Crumb } from "@/components/ui/Breadcrumbs";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes, siteConfig } from "@/config/site";
import { getAllCourses, getCategories, getCoursesByCategory } from "@/lib/api/courses";
import { breadcrumbJsonLd, courseListJsonLd, pageMetadata } from "@/lib/seo";
import type { Category, CourseCard } from "@/types/api";

/**
 * /courses                          every course, grouped by category
 * /courses?category=graphic-design  only that category (unknown slug = 404)
 * /courses?q=react                  search results (not indexed by search engines)
 *
 * The category tabs (CategoryBar) switch between them. They are in the page's instant shell;
 * the filters are only known per request, so the content streams in under a skeleton.
 */

const COURSES_DESCRIPTION = `Browse every course at ${siteConfig.name}: live batches, recorded lessons, real projects and certificates.`;

type Filters = { category?: string; q?: string };

async function readFilters(searchParams: PageProps<"/courses">["searchParams"]): Promise<Filters> {
  const params = await searchParams;
  const value = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  return { category: value(params.category), q: value(params.q)?.slice(0, 100) };
}

export async function generateMetadata({ searchParams }: PageProps<"/courses">): Promise<Metadata> {
  const { category, q } = await readFilters(searchParams);

  if (q) return pageMetadata({ title: `Search results for "${q}"`, path: routes.search(q), noIndex: true });

  if (category) {
    const found = await findCategory(category);
    if (!found) return { title: "Category not found", robots: { index: false, follow: true } };
    return pageMetadata({
      title: `${found.name} courses`,
      description: `${found.name} courses at ${siteConfig.name}: live classes, recorded lessons, projects and certificates. Find your course and join the next batch.`,
      path: routes.category(found.slug),
    });
  }

  return pageMetadata({ title: "All courses", description: COURSES_DESCRIPTION, path: routes.courses });
}

export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const categories = await getCategories(); // cached, so it is part of the instant shell

  return (
    <>
      <CategoryBar categories={categories} />
      <Suspense fallback={<Loading />}>
        <Courses searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Courses({ searchParams }: { searchParams: PageProps<"/courses">["searchParams"] }) {
  const { category, q } = await readFilters(searchParams);

  if (q) return <SearchResults q={q} />;
  if (category) {
    const found = await findCategory(category);
    if (!found) notFound();
    return <CategoryCourses category={found} />;
  }
  return <AllCourses />;
}

async function findCategory(slug: string): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.slug === slug);
}

const coursesCrumb: Crumb = { label: "Courses", href: routes.courses };
const homeCrumb: Crumb = { label: "Home", href: routes.home };

/** /courses : one section per category. */
async function AllCourses() {
  const groups = await getCoursesByCategory(50);
  const crumbs: Crumb[] = [homeCrumb, { label: "Courses" }];

  return (
    <>
      <CoursesHeader crumbs={crumbs} title="All courses" description={COURSES_DESCRIPTION} />
      {groups.length === 0 ? (
        <Container className="py-12">
          <NoCourses message="No courses are open yet. Please check back soon." />
        </Container>
      ) : (
        <div className="divide-y divide-line">
          {groups.map(({ category, courses, total }) => (
            <section key={category.id} id={category.slug} aria-labelledby={`category-${category.id}`} className="py-12">
              <Container>
                <div className="mb-6">
                  <h2 id={`category-${category.id}`} className="text-2xl font-bold text-ink">
                    <Link href={routes.category(category.slug)} className="transition hover:text-brand">
                      {category.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {total} {total === 1 ? "course" : "courses"}
                  </p>
                </div>
                <CourseGrid courses={courses} />
                {total > courses.length && (
                  <div className="mt-8 flex justify-center">
                    <LinkButton href={routes.category(category.slug)} variant="outline">
                      View all {total} {category.name} courses
                    </LinkButton>
                  </div>
                )}
              </Container>
            </section>
          ))}
        </div>
      )}
      <JsonLd data={[breadcrumbJsonLd(crumbs, routes.courses), courseListJsonLd(groups.flatMap((g) => g.courses))]} />
    </>
  );
}

/** /courses?category=... */
async function CategoryCourses({ category }: { category: Category }) {
  const courses = await getAllCourses({ categoryId: category.id });
  const crumbs: Crumb[] = [homeCrumb, coursesCrumb, { label: category.name }];

  return (
    <>
      <CoursesHeader
        crumbs={crumbs}
        title={`${category.name} courses`}
        description={`Every ${category.name} course we offer. Pick one, join the next batch and learn with live classes and real projects.`}
      />
      <CourseList courses={courses} empty={`There are no ${category.name} courses right now.`} />
      <JsonLd data={[breadcrumbJsonLd(crumbs, routes.category(category.slug)), courseListJsonLd(courses)]} />
    </>
  );
}

/** /courses?q=... (the search box's "see all results") */
async function SearchResults({ q }: { q: string }) {
  const courses = await getAllCourses({ q });

  return (
    <>
      <CoursesHeader crumbs={[homeCrumb, coursesCrumb, { label: "Search" }]} title={`Results for "${q}"`} />
      <CourseList courses={courses} empty={`No course matches "${q}". Try another word, or browse all courses.`} />
    </>
  );
}

function CourseList({ courses, empty }: { courses: CourseCard[]; empty: string }) {
  return (
    <Container className="py-12">{courses.length > 0 ? <CourseGrid courses={courses} /> : <NoCourses message={empty} />}</Container>
  );
}

function Loading() {
  return (
    <>
      <CoursesHeader crumbs={[homeCrumb, { label: "Courses" }]} title="Courses" />
      <Container className="py-12">
        <CourseGridSkeleton />
      </Container>
    </>
  );
}
