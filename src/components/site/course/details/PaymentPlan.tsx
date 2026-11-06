import { CourseSection } from "./CourseSection";
import { CoursePrice } from "@/components/site/course/CoursePrice";
import { WalletIcon } from "@/components/ui/Icons";
import { formatTaka } from "@/lib/format";
import type { CourseDetail } from "@/types/api";

/** Pay at once, or in installments (each one due before a module). */
export function PaymentPlan({ price, plan }: { price: NonNullable<CourseDetail["price"]>; plan: CourseDetail["payment_plan"] }) {
  const installments = plan.length > 1;

  return (
    <CourseSection id="payment" title="Course fee" description="Pay the full fee at once, or split it into installments.">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <WalletIcon className="size-4 text-brand-purple" /> Full payment
          </p>
          <div className="mt-3">
            <CoursePrice price={price} size="xl" />
          </div>
          <p className="mt-2 text-sm text-muted">Pay once and get the whole course.</p>
        </div>

        {installments && (
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <WalletIcon className="size-4 text-brand-purple" /> In {plan.length} installments
            </p>
            <ol className="mt-4 space-y-3">
              {plan.map((step, i) => (
                <li key={`${step.name}-${i}`} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-soft text-xs font-bold text-brand-purple">{i + 1}</span>
                  <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{step.name}</p>
                      <p className="text-xs text-muted">{step.due}</p>
                    </div>
                    <p className="font-heading font-bold text-ink">{formatTaka(step.amount)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </CourseSection>
  );
}
