import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/site";

export function CtaBanner() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="bg-brand-gradient relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12">
          <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
          <div aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-white/10" />
          <h2 className="relative text-3xl font-bold sm:text-4xl">Ready to start learning?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/85">Join a batch today and learn step by step with your mentor.</p>
          <div className="relative mt-8 flex justify-center">
            <LinkButton href={routes.courses} variant="white" size="lg">
              Browse courses
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
