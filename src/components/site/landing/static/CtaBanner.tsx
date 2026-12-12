import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/site";
import { CountUp } from "./CountUp";

// Edit the numbers here.
const STATS = [
  { value: 500, label: "Job placements" },
  { value: 2000, label: "Students" },
  { value: 20, label: "Live courses" },
  { value: 1000, label: "Freelancers" },
];

/** The call to action on the left, the counters on the right (2 per row); stacked on a phone. */
export function CtaBanner() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="bg-brand-gradient relative overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-12">
          <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
          <div aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-white/10" />

          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div className="text-center lg:text-left">
              <h2 className="text-3xl font-bold sm:text-4xl">Ready to start learning?</h2>
              <p className="mx-auto mt-3 max-w-xl text-white/85 lg:mx-0">Join a batch today and learn step by step with your mentor.</p>
              <div className="mt-8 flex justify-center lg:justify-start">
                <LinkButton href={routes.courses} variant="white" size="lg">
                  Browse courses
                </LinkButton>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:gap-4">
              {STATS.map((stat) => (
                // label first for screen readers, shown under the number
                <div key={stat.label} className="flex flex-col-reverse rounded-2xl bg-white/10 px-4 py-5 text-center ring-1 ring-white/20 backdrop-blur-sm sm:py-6">
                  <dt className="mt-1 text-sm text-white/85">{stat.label}</dt>
                  <dd className="text-3xl font-bold sm:text-4xl">
                    <CountUp to={stat.value} suffix="+" />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
