import { CategoryTabs } from "./CategoryTabs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { CategoryWithCourses } from "@/lib/api/courses";

/** "Courses by category" section. Hidden when there are no courses at all. */
export function CategoryCourses({ groups }: { groups: CategoryWithCourses[] }) {
  if (groups.length === 0) return null;

  return (
    <section id="courses" className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Our courses"
          title="Find the right course for you"
          description="Pick a category and start learning with a live batch or at your own pace."
        />
        <CategoryTabs groups={groups} />
      </Container>
    </section>
  );
}
