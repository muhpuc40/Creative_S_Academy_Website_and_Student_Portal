import Image from "next/image";
import { ComboCover } from "./ComboCover";
import { CoursePrice } from "@/components/site/course/CoursePrice";
import { Countdown } from "@/components/site/course/details/Countdown";
import { EnrollActions } from "@/components/site/course/details/EnrollActions";
import { CheckIcon } from "@/components/ui/Icons";
import { formatTaka } from "@/lib/format";
import { comboOffer, savePercent } from "@/lib/offer";
import type { ComboDetail } from "@/types/api";

/** The card beside a combo (below the hero on phones): picture, price, deadline countdown, Enroll / Share, the courses inside. */
export function ComboEnrollCard({ combo }: { combo: ComboDetail }) {
  const save = savePercent(combo.price);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-brand/10">
      <div className="relative aspect-video bg-soft">
        {combo.thumbnail ? (
          <Image src={combo.thumbnail} alt={combo.title} fill sizes="(min-width: 1024px) 384px, 100vw" className="object-cover" preload />
        ) : (
          <ComboCover title={combo.title} />
        )}
      </div>

      <div className="space-y-5 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CoursePrice price={{ final: combo.price.final, actual: combo.price.courses_total }} size="xl" />
            {save > 0 && <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">{save}% OFF</span>}
          </div>
          {combo.price.you_save > 0 && <p className="mt-1 text-sm font-medium text-green-700">You save {formatTaka(combo.price.you_save)}</p>}
          <p className="mt-1 text-sm text-muted">One payment for all {combo.courses.length} courses.</p>
        </div>

        {combo.ends_at && <Countdown to={combo.ends_at} label="Offer ends in" />}

        <EnrollActions offer={comboOffer(combo)} />

        <div className="border-t border-line pt-4">
          <p className="text-sm font-semibold text-ink">This combo includes</p>
          <ul className="mt-3 space-y-2.5">
            {combo.courses.map((course) => (
              <li key={course.id} className="flex items-start gap-3 text-sm text-muted">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-purple" />
                {course.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
