import Image from "next/image";
import Link from "next/link";
import { ComboCover } from "./ComboCover";
import { CoursePrice } from "@/components/site/course/CoursePrice";
import { CheckIcon, ClockIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { plural } from "@/lib/course";
import { formatDate } from "@/lib/format";
import { savePercent } from "@/lib/offer";
import type { ComboCard as Combo } from "@/types/api";

/** How many course names a card lists before "+ 2 more courses". */
const LISTED = 3;

/** A combo in the /combos list: picture, the courses inside, price and deadline. */
export function ComboCard({ combo }: { combo: Combo }) {
  const save = savePercent(combo.price);
  const ends = formatDate(combo.ends_at);
  const more = combo.courses.length - LISTED;

  return (
    <Link
      href={routes.combo(combo)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10"
    >
      <div className="relative aspect-video overflow-hidden bg-soft">
        {combo.thumbnail ? (
          <Image
            src={combo.thumbnail}
            alt={combo.title}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <ComboCover title={combo.title} />
        )}
        {save > 0 && <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">Save {save}%</span>}
        <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {plural(combo.course_count, "course")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-ink group-hover:text-brand">{combo.title}</h3>

        <ul className="space-y-1.5 text-sm text-muted">
          {combo.courses.slice(0, LISTED).map((course) => (
            <li key={course.id} className="flex items-start gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-purple" />
              <span className="line-clamp-1">{course.title}</span>
            </li>
          ))}
          {more > 0 && <li className="pl-6 text-xs font-semibold text-brand-purple">+ {plural(more, "more course")}</li>}
        </ul>

        <div className="mt-auto space-y-3">
          {ends && (
            <p className="inline-flex items-center gap-1.5 text-xs text-muted">
              <ClockIcon className="size-3.5" /> Offer ends {ends}
            </p>
          )}
          <div className="flex items-center justify-between border-t border-line pt-3">
            <CoursePrice price={{ final: combo.price.final, actual: combo.price.courses_total }} />
            <span className="text-sm font-semibold text-brand-purple">View combo →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
