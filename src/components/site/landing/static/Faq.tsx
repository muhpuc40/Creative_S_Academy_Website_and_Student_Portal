import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { youtubeId } from "@/lib/course";
import { cn } from "@/lib/format";
import { FaqVideo } from "./FaqVideo";

// Edit the questions here.
const FAQS = [
  {
    q: "How do I pay for a course?",
    a: "Send the amount to one of our payment accounts (mobile banking or bank), then submit the transaction ID (TrxID). Our team verifies it and your course opens.",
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

/**
 * Native <details> accordion: works without JavaScript. They share name="faq", so opening one closes the open one.
 * With siteConfig.faqVideo set: the video on the left, the questions on the right (stacked on a phone).
 */
export function Faq() {
  const video = youtubeId(siteConfig.faqVideo.url);

  return (
    <section id="faq" className="bg-soft py-16 sm:py-20">
      <Container className={video ? "max-w-6xl" : "max-w-3xl"}>
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <div className={cn("mt-10", video && "grid items-start gap-8 lg:grid-cols-2 lg:gap-10")}>
          {video && (
            // stays in view while a long answer is open
            <div className="lg:sticky lg:top-24">
              <FaqVideo id={video} title={siteConfig.faqVideo.title} />
            </div>
          )}
          <div className="space-y-3">
            {FAQS.map((item) => (
              <details key={item.q} name="faq" className="group rounded-2xl border border-line bg-white px-5 open:shadow-md open:shadow-brand/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDownIcon className="size-5 shrink-0 text-brand transition group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
