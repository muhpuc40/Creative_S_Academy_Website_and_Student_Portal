"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/shared/Logo";
import { ArrowRightIcon, BookIcon, CalendarIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, PackageIcon, UsersIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { plural } from "@/lib/course";
import { cn, formatDate, formatTaka } from "@/lib/format";
import { savePercent } from "@/lib/offer";
import type { CategoryWithCourses } from "@/lib/api/courses";
import type { ComboCard, CourseCard } from "@/types/api";

// The navbar's menus: "All courses" and "Combos" (desktop), and the sidebar with both (phones / tablets).

type Props = {
  groups: CategoryWithCourses[];
  onClose: () => void;
};

/**
 * Desktop (lg and up): full-width "All courses" menu under the navbar.
 * Categories on the left (click one to pick it), the picked category's courses on the right
 * (that list scrolls inside and is never taller than the left side).
 */
export function AllCoursesMenu({ groups, onClose }: Props) {
  const [activeId, setActiveId] = useState<number | null>(groups[0]?.category.id ?? null);
  const active = groups.find((g) => g.category.id === activeId) ?? groups[0];

  return (
    <div className="scrollbar-slim hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white shadow-2xl shadow-ink/10 lg:block">
      <div className="mx-auto max-w-7xl px-8 py-8">
        {active ? (
          <DesktopMenu groups={groups} active={active} onActive={setActiveId} onClose={onClose} />
        ) : (
          <p className="text-sm text-muted">Courses are coming soon.</p>
        )}
      </div>
    </div>
  );
}

/** Desktop (lg and up): full-width "Combos" menu under the navbar, every combo on offer. */
export function CombosMenu({ combos, onClose }: { combos: ComboCard[]; onClose: () => void }) {
  return (
    <div className="scrollbar-slim hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white shadow-2xl shadow-ink/10 lg:block">
      <div className="mx-auto max-w-7xl px-8 py-8">
        <MenuHeading>Combo offers</MenuHeading>
        <ul className="mt-5 grid grid-cols-3 gap-3">
          {combos.map((combo) => (
            <li key={combo.id}>
              <MenuCombo combo={combo} onClick={onClose} />
            </li>
          ))}
        </ul>
        <AllCombosButton onClose={onClose} className="mx-auto w-fit px-10" />
      </div>
    </div>
  );
}

/**
 * Phones / tablets (below lg): "All courses" as a sidebar that slides in from the left.
 * Each category opens its courses right under it (accordion); the combo offers are listed below.
 * Rendered in a portal: the navbar moves (hide on scroll), which would break a fixed panel inside it.
 */
export function AllCoursesDrawer({ groups, combos, onClose }: Props & { combos: ComboCard[] }) {
  const [activeId, setActiveId] = useState<number | null>(groups[0]?.category.id ?? null);

  return createPortal(
    <div className="fixed inset-0 z-[60] lg:hidden">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="All courses"
        className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm animate-drawer-in-left flex-col bg-white shadow-2xl"
      >
        <div className="box-content flex h-16 shrink-0 items-center justify-between border-b border-line px-4 sm:h-[4.5rem] sm:px-6">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-soft">
            <CloseIcon />
          </button>
        </div>
        <div className="scrollbar-slim flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {groups.length === 0 ? (
            <p className="text-sm text-muted">Courses are coming soon.</p>
          ) : (
            <MobileMenu groups={groups} activeId={activeId} onActive={setActiveId} onClose={onClose} />
          )}
          {combos.length > 0 && (
            <div className="mt-8">
              <MenuHeading>Combo offers</MenuHeading>
              <ul className="mt-4 space-y-2">
                {combos.map((combo) => (
                  <li key={combo.id}>
                    <MenuCombo combo={combo} onClick={onClose} compact />
                  </li>
                ))}
              </ul>
              <AllCombosButton onClose={onClose} />
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

// ---------- desktop (lg and up) ----------

function DesktopMenu({
  groups,
  active,
  onActive,
  onClose,
}: {
  groups: CategoryWithCourses[];
  active: CategoryWithCourses;
  onActive: (id: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="grid grid-cols-[1.5fr_1fr] gap-8">
      {/* left: decides the height of the menu */}
      <div>
        <MenuHeading>Course categories</MenuHeading>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {groups.map(({ category, total }) => {
            const selected = category.id === active.category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onActive(category.id)}
                aria-pressed={selected}
                className={cn(
                  "flex items-center gap-4 rounded-2xl p-3.5 text-left transition",
                  selected ? "bg-brand-gradient text-white shadow-lg shadow-brand/25" : "bg-soft text-ink hover:bg-line",
                )}
              >
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-white", selected ? "text-brand-purple" : "text-brand")}>
                  <CategoryIcon icon={category.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{category.name}</span>
                  <span className={cn("text-xs", selected ? "text-white/80" : "text-muted")}>{courseCount(total)}</span>
                </span>
                {selected && <ChevronRightIcon className="size-5 shrink-0" />}
              </button>
            );
          })}
        </div>
        <AllCoursesButton onClose={onClose} />
      </div>

      {/* right: fills the same height and scrolls inside */}
      <div className="flex min-h-0 flex-col">
        <div className="flex items-center gap-4">
          <MenuHeading className="flex-1">{active.category.name}</MenuHeading>
          <ViewAllLink slug={active.category.slug} onClose={onClose} />
        </div>
        <div className="relative mt-5 min-h-56 flex-1">
          <ul className="scrollbar-slim absolute inset-0 space-y-3 overflow-y-auto rounded-2xl bg-soft p-3">
            {active.courses.map((course) => (
              <li key={course.id}>
                <MenuCourse course={course} onClick={onClose} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ---------- phones / tablets (below lg) ----------

function MobileMenu({
  groups,
  activeId,
  onActive,
  onClose,
}: {
  groups: CategoryWithCourses[];
  activeId: number | null;
  onActive: (id: number | null) => void;
  onClose: () => void;
}) {
  return (
    <div>
      <MenuHeading>Course categories</MenuHeading>
      <ul className="mt-4 space-y-2">
        {groups.map(({ category, courses, total }) => {
          const open = category.id === activeId;
          return (
            <li key={category.id} className={cn("overflow-hidden rounded-2xl transition", open ? "bg-soft ring-1 ring-brand/20" : "bg-soft/60")}>
              <button
                type="button"
                onClick={() => onActive(open ? null : category.id)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 p-3 text-left"
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", open ? "bg-brand-gradient text-white" : "bg-white text-brand")}>
                  <CategoryIcon icon={category.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{category.name}</span>
                  <span className="text-xs text-muted">{courseCount(total)}</span>
                </span>
                <ChevronDownIcon className={cn("size-5 shrink-0 text-muted transition", open && "rotate-180 text-brand")} />
              </button>

              {open && (
                <div className="space-y-2 px-3 pb-3">
                  {courses.map((course) => (
                    <MenuCourse key={course.id} course={course} onClick={onClose} compact />
                  ))}
                  <Link
                    href={routes.category(category.slug)}
                    onClick={onClose}
                    className="flex items-center justify-center gap-1 rounded-xl py-2 text-sm font-semibold text-brand-purple hover:bg-white"
                  >
                    View all {category.name} <ArrowRightIcon className="size-4" />
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <AllCoursesButton onClose={onClose} />
    </div>
  );
}

// ---------- shared pieces ----------

const courseCount = (n: number) => `${n} ${n === 1 ? "course" : "courses"}`;

function MenuHeading({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <h2 className="shrink-0 text-lg font-semibold text-ink">{children}</h2>
      <span className="h-px flex-1 bg-line" aria-hidden />
    </div>
  );
}

function AllCoursesButton({ onClose }: { onClose: () => void }) {
  return (
    <Link
      href={routes.courses}
      onClick={onClose}
      className="mt-5 flex h-12 items-center justify-center gap-2 rounded-2xl bg-ink font-semibold text-white transition hover:bg-brand-dark"
    >
      All courses <ArrowRightIcon className="size-5" />
    </Link>
  );
}

function AllCombosButton({ onClose, className }: { onClose: () => void; className?: string }) {
  return (
    <Link
      href={routes.combos}
      onClick={onClose}
      className={cn("mt-5 flex h-12 items-center justify-center gap-2 rounded-2xl bg-ink font-semibold text-white transition hover:bg-brand-dark", className)}
    >
      All combo offers <ArrowRightIcon className="size-5" />
    </Link>
  );
}

function ViewAllLink({ slug, onClose }: { slug: string; onClose: () => void }) {
  return (
    <Link href={routes.category(slug)} onClick={onClose} className="shrink-0 rounded-lg bg-soft px-3 py-1.5 text-sm font-semibold text-brand-purple hover:bg-line">
      View all
    </Link>
  );
}

function MenuCourse({ course, onClick, compact = false }: { course: CourseCard; onClick: () => void; compact?: boolean }) {
  const start = formatDate(course.batch?.start_date ?? null);
  const seats = course.batch?.seats_left;

  return (
    <Link href={routes.course(course)} onClick={onClick} className="flex gap-3 rounded-xl bg-white p-2.5 transition hover:shadow-md">
      <span className={cn("bg-brand-gradient relative aspect-video shrink-0 self-start overflow-hidden rounded-lg", compact ? "w-20" : "w-28")}>
        {course.thumbnail && <Image src={course.thumbnail} alt="" fill sizes={compact ? "80px" : "112px"} className="object-cover" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-semibold text-ink">{course.title}</span>
        {course.batch && (
          <span className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-muted">
            {start && (
              <span className="inline-flex items-center gap-1 rounded-md bg-soft px-1.5 py-0.5">
                <CalendarIcon className="size-3" /> Starts {start}
              </span>
            )}
            {!compact && <span className="rounded-md bg-soft px-1.5 py-0.5">{course.batch.name}</span>}
            {typeof seats === "number" && (
              <span className="inline-flex items-center gap-1 rounded-md bg-soft px-1.5 py-0.5">
                <UsersIcon className="size-3" /> {seats > 0 ? `${seats} seats left` : "Full"}
              </span>
            )}
          </span>
        )}
      </span>
    </Link>
  );
}

function MenuCombo({ combo, onClick, compact = false }: { combo: ComboCard; onClick: () => void; compact?: boolean }) {
  const save = savePercent(combo.price);

  return (
    <Link href={routes.combo(combo)} onClick={onClick} className="flex h-full gap-3 rounded-xl bg-soft p-2.5 transition hover:bg-line">
      <span className={cn("bg-brand-gradient relative grid aspect-video shrink-0 place-items-center self-start overflow-hidden rounded-lg text-white", compact ? "w-20" : "w-28")}>
        {combo.thumbnail ? (
          <Image src={combo.thumbnail} alt="" fill sizes={compact ? "80px" : "112px"} className="object-cover" />
        ) : (
          <PackageIcon className="size-5" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-semibold text-ink">{combo.title}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
          <span className="rounded-md bg-white px-1.5 py-0.5">{plural(combo.course_count, "course")}</span>
          {save > 0 && <span className="rounded-md bg-brand/10 px-1.5 py-0.5 font-semibold text-brand">Save {save}%</span>}
          <span className="font-semibold text-brand-purple">{formatTaka(combo.price.final)}</span>
        </span>
      </span>
    </Link>
  );
}

/** The category icon from the API if it is an image URL, otherwise a default icon. */
function CategoryIcon({ icon }: { icon: string | null }) {
  if (icon && /^https?:\/\//.test(icon)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={icon} alt="" className="size-6 object-contain" />;
  }
  return <BookIcon className="size-5" />;
}
