import { CourseSection } from "@/components/site/course/details/CourseSection";
import { formatTaka } from "@/lib/format";
import type { ComboDetail } from "@/types/api";

/** Each course's own price, their total, the combo discount and what the student pays. */
export function PriceBreakdown({ combo }: { combo: ComboDetail }) {
  return (
    <CourseSection id="price" title="Price breakdown" description="Bought one by one, these courses cost more. Together you pay one combo price.">
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <caption className="sr-only">Price of each course and the combo price</caption>
          <tbody className="divide-y divide-line">
            {combo.courses.map((course) => (
              <tr key={course.id}>
                <th scope="row" className="px-5 py-3 text-left font-normal text-muted">
                  {course.title}
                </th>
                <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-ink">{course.price ? formatTaka(course.price.final) : "-"}</td>
              </tr>
            ))}
            <tr className="bg-soft/60">
              <th scope="row" className="px-5 py-3 text-left font-semibold text-ink">
                Total if bought separately
              </th>
              <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-ink">{formatTaka(combo.price.courses_total)}</td>
            </tr>
            {combo.price.you_save > 0 && (
              <tr>
                <th scope="row" className="px-5 py-3 text-left font-normal text-green-700">
                  Combo discount
                </th>
                <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-green-700">- {formatTaka(combo.price.you_save)}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-line">
              <th scope="row" className="px-5 py-4 text-left font-heading text-base font-bold text-ink">
                You pay
              </th>
              <td className="whitespace-nowrap px-5 py-4 text-right font-heading text-xl font-bold text-brand-purple">{formatTaka(combo.price.final)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </CourseSection>
  );
}
