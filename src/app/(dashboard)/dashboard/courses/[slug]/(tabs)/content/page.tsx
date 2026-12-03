import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { UnlockNotice } from "@/components/dashboard/learn/bits";
import { OutlineList } from "@/components/dashboard/learn/OutlineList";
import { getOutline, validSlug } from "@/lib/learn/server";
import type { Outline } from "@/types/learn";

/** /dashboard/courses/{slug}/content : every stage, module and item, with what's done and what's locked. */
export const metadata = { title: "Course content" };

export default function CourseContentPage({ params }: PageProps<"/dashboard/courses/[slug]/content">) {
  return (
    <Suspense fallback={<ListSkeleton rows={4} />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/dashboard/courses/[slug]/content">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getOutline(slug);
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const outline = res.data.data as Outline;

  return (
    <div className="space-y-6">
      {outline.unlock && <UnlockNotice unlock={outline.unlock} />}
      <OutlineList slug={slug} outline={outline} />
    </div>
  );
}
