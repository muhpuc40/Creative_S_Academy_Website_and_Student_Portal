import Link from "next/link";
import { ChevronDownIcon, LockIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import { itemTypeLabel, lockShort } from "@/lib/learn/labels";
import type { LearnItem, Outline } from "@/types/learn";
import { Empty, ItemMark, ItemTypeIcon } from "./bits";

type Props = {
  slug: string;
  outline: Outline;
  /**
   * The classroom's sidebar: the item open now is highlighted, and only its module starts open.
   * Without it (the Content tab) every module starts open.
   */
  current?: { moduleId: number; itemId: number | null };
};

/** The whole course: stages > modules > items, with what's done and what's locked (and why). */
export function OutlineList({ slug, outline, current }: Props) {
  const compact = Boolean(current);
  if (outline.stages.length === 0) return <Empty>The course content isn&apos;t published yet.</Empty>;

  return (
    <div className={compact ? "space-y-5" : "space-y-8"}>
      {outline.stages.map((stage) => (
        <section key={stage.id} id={`stage-${stage.id}`} className="scroll-mt-24">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className={compact ? "text-xs font-semibold uppercase tracking-wide text-muted" : "font-semibold text-ink"}>{stage.title}</h3>
            <span className="shrink-0 text-xs text-muted">
              {stage.done}/{stage.total} done
            </span>
          </div>
          {!compact && stage.description && <p className="mt-1 text-sm text-muted">{stage.description}</p>}

          <div className={cn("space-y-2", compact ? "mt-2" : "mt-3")}>
            {stage.modules.map((module) => (
              <details
                key={module.id}
                open={compact ? current?.moduleId === module.id : true}
                className="group overflow-hidden rounded-xl border border-line bg-surface"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-soft/50 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0 flex-1">
                    <p className={cn("font-semibold text-ink", compact ? "text-sm" : "text-[0.95rem]")}>
                      {module.week ? <span className="text-muted">Week {module.week} · </span> : null}
                      {module.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {module.total === 0 ? "Nothing here yet" : `${module.done} of ${module.total} done`}
                    </p>
                  </div>
                  {!module.can_open && <LockIcon className="size-4 shrink-0 text-muted" aria-label="Locked" />}
                  <ChevronDownIcon className="size-4 shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                {module.items.length > 0 && (
                  <ul className="border-t border-line">
                    {module.items.map((item) => (
                      <li key={item.id}>
                        <ItemRow slug={slug} moduleId={module.id} item={item} active={current?.itemId === item.id} compact={compact} />
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ItemRow({ slug, moduleId, item, active, compact }: { slug: string; moduleId: number; item: LearnItem; active: boolean; compact: boolean }) {
  // why it's locked, or that the student was excused from it
  const note = item.done ? null : !item.can_open ? lockShort(item.reason, item.available_at) : item.excused ? "Excused" : null;

  return (
    <Link
      href={routes.learnItem(slug, moduleId, item.id)}
      aria-current={active ? "true" : undefined}
      className={cn("flex items-start gap-3 px-4 transition hover:bg-soft/60", compact ? "py-2" : "py-2.5", active && "bg-soft")}
    >
      <ItemMark item={item} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm", active ? "font-semibold text-brand-purple" : "text-ink")}>{item.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
          <ItemTypeIcon type={item.type} className="size-3.5" />
          {itemTypeLabel[item.type]}
          {note && !compact && <span>· {note}</span>}
        </p>
        {/* the narrow sidebar: on its own line */}
        {note && compact && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      </div>
    </Link>
  );
}
