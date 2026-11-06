import { CourseSection } from "./CourseSection";
import { CheckIcon } from "@/components/ui/Icons";

export function LearningOutcomes({ outcomes }: { outcomes: string[] }) {
  return (
    <CourseSection id="outcomes" title="What you'll learn">
      <ul className="grid gap-3 rounded-2xl bg-soft p-5 sm:grid-cols-2 sm:p-6">
        {outcomes.map((outcome) => (
          <li key={outcome} className="flex gap-3 text-sm leading-relaxed text-ink">
            <span className="bg-brand-gradient mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white">
              <CheckIcon className="size-3" strokeWidth={3} />
            </span>
            {outcome}
          </li>
        ))}
      </ul>
    </CourseSection>
  );
}
