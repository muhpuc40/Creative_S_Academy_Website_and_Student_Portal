import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { Card, Empty, ItemMark, LockLine } from "@/components/dashboard/learn/bits";
import { OpenResourceButton } from "@/components/dashboard/learn/classroom/OpenResourceButton";
import { routes } from "@/config/site";
import { getLearnPage, validSlug } from "@/lib/learn/server";
import type { ResourceRow } from "@/types/learn";

/** /dashboard/courses/{slug}/resources : every file and link of the course in one list. */
export const metadata = { title: "Resources" };

export default function CourseResourcesPage({ params }: PageProps<"/dashboard/courses/[slug]/resources">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <ResourceList params={params} />
    </Suspense>
  );
}

async function ResourceList({ params }: { params: PageProps<"/dashboard/courses/[slug]/resources">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getLearnPage(slug, "resources");
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const rows = res.data.data as ResourceRow[];

  return (
    <Card title="Resources">
      {rows.length === 0 ? (
        <Empty>This course has no resources yet.</Empty>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <ItemMark item={row} />
              <div className="min-w-0 flex-1">
                {row.module.id !== null ? (
                  <Link href={routes.learnItem(slug, row.module.id, row.id)} className="text-sm font-medium text-ink hover:text-brand hover:underline">
                    {row.title}
                  </Link>
                ) : (
                  <p className="text-sm font-medium text-ink">{row.title}</p>
                )}
                {row.can_open ? <p className="text-xs text-muted">{row.module.title}</p> : <LockLine item={row} />}
              </div>
              {row.can_open && <OpenResourceButton itemId={row.id} done={row.done} />}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
