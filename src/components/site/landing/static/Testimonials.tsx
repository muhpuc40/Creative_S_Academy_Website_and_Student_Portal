import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Testimonial = { name: string; role: string; quote: string };

// Add real student reviews here. The section stays hidden while the list is empty.
// Later this can come from the API (course_reviews).
const TESTIMONIALS: Testimonial[] = [];

export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section className="bg-soft py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Student stories" title="What our learners say" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="rounded-2xl border border-line bg-white p-6">
              <blockquote className="text-sm leading-relaxed text-ink">“{t.quote}”</blockquote>
              <figcaption className="mt-4">
                <p className="font-semibold text-ink">{t.name}</p>
                <p className="text-xs text-muted">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
