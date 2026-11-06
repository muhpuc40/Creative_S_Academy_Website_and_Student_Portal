"use client";

import { useState } from "react";
import { CourseSection } from "./CourseSection";
import { PreviewVideo } from "./PreviewVideo";
import { BookIcon, ChevronDownIcon, ClipboardIcon, FileIcon, LiveIcon, PlayIcon } from "@/components/ui/Icons";
import { formatDuration, itemSummary, plural, type CourseTotals } from "@/lib/course";
import { cn } from "@/lib/format";
import type { CourseItemType, CourseModule, CourseStage } from "@/types/api";

const ITEM_ICONS: Record<CourseItemType, typeof PlayIcon> = {
  live: LiveIcon,
  recorded: PlayIcon,
  assignment: ClipboardIcon,
  exam: FileIcon,
  resources: BookIcon,
};

/**
 * Stages as a timeline; the modules of each stage open and close (first one open).
 * A module shows its goal, what it has (live classes, lessons...) and its free preview videos.
 */
export function Curriculum({ stages, totals }: { stages: CourseStage[]; totals: CourseTotals }) {
  const allKeys = stages.flatMap((stage, s) => stage.modules.map((_, m) => `${s}-${m}`));
  const [open, setOpen] = useState<Set<string>>(() => new Set(allKeys.slice(0, 1)));
  const allOpen = open.size === allKeys.length;

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const summary = [
    plural(stages.length, "stage"),
    plural(totals.modules, "module"),
    totals.items.live > 0 && plural(totals.items.live, "live class", "live classes"),
    totals.items.recorded > 0 && plural(totals.items.recorded, "recorded lesson"),
  ].filter(Boolean);

  return (
    <CourseSection
      id="curriculum"
      title="Course curriculum"
      description={summary.join(" · ")}
      action={
        allKeys.length > 1 && (
          <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(allKeys))} className="text-sm font-semibold text-brand-purple hover:text-brand">
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        )
      }
    >
      <ol className="space-y-8">
        {stages.map((stage, s) => (
          <li key={`${stage.title}-${s}`} className="relative pl-12">
            {/* timeline: a numbered dot and a line down to the next stage */}
            <span className="bg-brand-gradient absolute left-0 top-0 grid size-9 place-items-center rounded-full font-heading text-sm font-bold text-white shadow-md shadow-brand/30">
              {s + 1}
            </span>
            {s < stages.length - 1 && <span aria-hidden className="absolute bottom-[-2rem] left-[1.06rem] top-11 w-0.5 bg-line" />}

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-lg font-semibold text-ink">{stage.title}</h3>
              {stage.duration_days ? <span className="text-xs font-medium text-muted">{formatDuration(stage.duration_days)}</span> : null}
            </div>
            {stage.description && <p className="mt-1 text-sm text-muted">{stage.description}</p>}

            <div className="mt-4 space-y-3">
              {stage.modules.map((module, m) => (
                <ModuleRow key={`${module.title}-${m}`} module={module} id={`module-${s}-${m}`} open={open.has(`${s}-${m}`)} onToggle={() => toggle(`${s}-${m}`)} />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </CourseSection>
  );
}

function ModuleRow({ module, id, open, onToggle }: { module: CourseModule; id: string; open: boolean; onToggle: () => void }) {
  const items = itemSummary(module.items);

  return (
    <div className={cn("overflow-hidden rounded-xl border bg-white transition", open ? "border-brand/30 shadow-md shadow-brand/5" : "border-line")}>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-soft/60">
        {module.week ? (
          <span className="shrink-0 rounded-md bg-soft px-2 py-1 text-xs font-bold text-brand-purple">Week {module.week}</span>
        ) : null}
        <span className="min-w-0 flex-1 font-semibold text-ink">{module.title}</span>
        {module.previews.length > 0 && <span className="hidden shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700 sm:inline">Free preview</span>}
        <ChevronDownIcon className={cn("size-5 shrink-0 text-brand transition", open && "rotate-180")} />
      </button>

      {open && (
        <div id={id} className="space-y-4 border-t border-line px-4 py-4">
          {module.objective && <p className="text-sm leading-relaxed text-muted">{module.objective}</p>}

          {items.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {items.map(({ type, count, label }) => {
                const Icon = ITEM_ICONS[type];
                return (
                  <li key={type} className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-medium text-ink">
                    <Icon className="size-3.5 text-brand-purple" /> {count} {label}
                  </li>
                );
              })}
            </ul>
          )}

          {module.previews.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Watch for free</p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {module.previews.map((preview) => (
                  <div key={preview.url}>
                    <PreviewVideo url={preview.url} title={preview.name} thumbnail={preview.thumbnail} size="sm" />
                    <p className="mt-1.5 line-clamp-2 text-xs font-medium text-ink">{preview.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
