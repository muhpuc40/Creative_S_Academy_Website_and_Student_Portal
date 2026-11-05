import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

// Edit the steps here.
const STEPS = [
  { title: "Choose a course", text: "Browse the categories and pick the course that fits your goal." },
  { title: "Enroll and pay", text: "Pay in full or the first installment, then send the transaction ID." },
  { title: "Start learning", text: "Once your payment is verified, the course opens in your dashboard." },
  { title: "Get certified", text: "Complete the course and download your certificate." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="How it works" title="Start in 4 simple steps" />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl border border-line p-6">
              <span className="text-brand-gradient font-heading text-4xl font-bold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
