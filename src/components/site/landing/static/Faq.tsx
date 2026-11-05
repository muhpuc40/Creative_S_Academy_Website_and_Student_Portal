import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ChevronDownIcon } from "@/components/ui/Icons";

// Edit the questions here.
const FAQS = [
  {
    q: "How do I pay for a course?",
    a: "Send the amount to one of our payment accounts (mobile banking or bank), then submit the transaction ID and a screenshot. Our team verifies it and your course opens.",
  },
  {
    q: "Can I pay in installments?",
    a: "Yes, many courses can be paid in installments. Each installment unlocks the next part of the course.",
  },
  {
    q: "How long does payment verification take?",
    a: "Usually within a few hours. You will see the status in your dashboard.",
  },
  {
    q: "On how many devices can I use my account?",
    a: "You can stay logged in on up to 2 devices at the same time.",
  },
  {
    q: "Will I get a certificate?",
    a: "Yes. When you complete a course you get a certificate with a link anyone can use to verify it.",
  },
];

/** Native <details> accordion: works without JavaScript. */
export function Faq() {
  return (
    <section id="faq" className="bg-soft py-16 sm:py-20">
      <Container className="max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <div className="mt-10 space-y-3">
          {FAQS.map((item) => (
            <details key={item.q} className="group rounded-2xl border border-line bg-white px-5 open:shadow-md open:shadow-brand/5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDownIcon className="size-5 shrink-0 text-brand transition group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
