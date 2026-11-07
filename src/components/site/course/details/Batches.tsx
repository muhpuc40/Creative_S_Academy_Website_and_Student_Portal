import Image from "next/image";
import { CourseSection } from "./CourseSection";
import { SeatsBar } from "./SeatsBar";
import { CalendarIcon, ClockIcon } from "@/components/ui/Icons";
import { cn, formatDate, initials } from "@/lib/format";
import type { CourseDetailBatch } from "@/types/api";

/** The batches you can join now: dates, seats and the instructor. */
export function Batches({ batches }: { batches: CourseDetailBatch[] }) {
  return (
    <CourseSection id="batches" title="Upcoming batches" description="Join a live batch and learn together with your instructor and classmates.">
      <div className="grid gap-4 sm:grid-cols-2">
        {batches.map((batch, i) => (
          <BatchCard key={batch.id} batch={batch} next={i === 0} />
        ))}
      </div>
    </CourseSection>
  );
}

function BatchCard({ batch, next }: { batch: CourseDetailBatch; next: boolean }) {
  const dates = [
    { icon: CalendarIcon, label: "Start date", value: formatDate(batch.start_date) },
    { icon: ClockIcon, label: "Ends around", value: formatDate(batch.approx_end_date) },
    { icon: CalendarIcon, label: "Last day to enroll", value: formatDate(batch.enroll_last_date) },
  ].filter((d) => d.value);

  return (
    <article className={cn("flex flex-col rounded-2xl border bg-white p-5", next ? "border-brand/40 shadow-lg shadow-brand/10" : "border-line")}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-ink">{batch.name}</h3>
        {next && <span className="bg-brand-gradient rounded-full px-2.5 py-0.5 text-xs font-bold text-white">Next batch</span>}
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        {dates.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="inline-flex items-center gap-2 text-muted">
              <Icon className="size-4 text-brand-purple" /> {label}
            </dt>
            <dd className="font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <SeatsBar batch={batch} className="mt-4" />

      {batch.instructor && (
        <div className="mt-auto pt-5">
          <div className="flex items-center gap-3 border-t border-line pt-4">
            {batch.instructor.avatar ? (
              <Image src={batch.instructor.avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
            ) : (
              <span className="bg-brand-gradient grid size-10 place-items-center rounded-full font-heading text-sm font-bold text-white">
                {initials(batch.instructor.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{batch.instructor.name}</p>
              {batch.instructor.designation && <p className="truncate text-xs text-muted">{batch.instructor.designation}</p>}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
