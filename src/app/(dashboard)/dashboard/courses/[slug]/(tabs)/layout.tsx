import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadError } from "@/components/dashboard/common/PageTitle";
import { CourseHeader } from "@/components/dashboard/learn/CourseHeader";
import { CourseTabs, CourseTabsSkeleton } from "@/components/dashboard/learn/CourseTabs";
import { getOutline, validSlug } from "@/lib/learn/server";
import type { Outline } from "@/types/learn";

/**
 * /dashboard/courses/{slug}/... : an enrolled course's pages (Overview, Content, Schedule,
 * Results, Attendance, Resources) under one header with the tabs. The classroom
 * (modules/{id}) has its own layout.
 */
export default function CourseLayout({ params, children }: LayoutProps<"/dashboard/courses/[slug]">) {
  return (
    <div className="space-y-6">
      <Suspense fallback={<HeaderSkeleton />}>
        <Header params={params} />
      </Suspense>
      {children}
    </div>
  );
}

async function Header({ params }: { params: LayoutProps<"/dashboard/courses/[slug]">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getOutline(slug);
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;

  return (
    <div className="space-y-5">
      <CourseHeader outline={res.data.data as Outline} />
      <CourseTabs slug={slug} />
    </div>
  );
}

function HeaderSkeleton() {
  return (
    <div className="space-y-5" aria-hidden>
      <div className="h-4 w-24 animate-pulse rounded bg-surface" />
      <div className="h-16 animate-pulse rounded-2xl bg-surface" />
      <CourseTabsSkeleton />
    </div>
  );
}
