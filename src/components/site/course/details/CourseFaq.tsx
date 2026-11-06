import { CourseSection } from "./CourseSection";
import { ChevronDownIcon } from "@/components/ui/Icons";

/** Native <details> accordion: works without JavaScript and search engines read the answers. */
export function CourseFaq({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <CourseSection id="faq" title="Frequently asked questions">
      <div className="space-y-3">
        {faqs.map((item, i) => (
          <details key={item.question} open={i === 0} className="group rounded-2xl border border-line bg-white px-5 open:shadow-md open:shadow-brand/5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDownIcon className="size-5 shrink-0 text-brand transition group-open:rotate-180" />
            </summary>
            <p className="whitespace-pre-line pb-5 text-sm leading-relaxed text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </CourseSection>
  );
}
