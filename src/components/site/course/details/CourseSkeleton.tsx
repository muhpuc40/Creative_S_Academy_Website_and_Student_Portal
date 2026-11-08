import { Container } from "@/components/ui/Container";

/** Placeholder of a course or combo page while it loads (only seen on its very first visit). */
export function CourseSkeleton() {
  const bar = "animate-pulse rounded-full";
  return (
    <div aria-hidden>
      <section className="bg-ink">
        <Container className="grid gap-10 pb-12 pt-[calc(var(--nav-h)+2.5rem)] lg:min-h-[26rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="space-y-5">
            <div className={`h-4 w-64 bg-white/10 ${bar}`} />
            <div className={`h-6 w-48 bg-white/10 ${bar}`} />
            <div className={`h-12 w-3/4 bg-white/15 ${bar}`} />
            <div className={`h-4 w-2/3 bg-white/10 ${bar}`} />
            <div className={`h-4 w-1/2 bg-white/10 ${bar}`} />
          </div>
        </Container>
      </section>
      <Container className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="mt-6 h-96 animate-pulse rounded-2xl bg-soft lg:col-start-2 lg:row-start-1 lg:-mt-72" />
        <div className="space-y-4 py-10 lg:col-start-1 lg:row-start-1">
          <div className={`h-6 w-56 bg-soft ${bar}`} />
          <div className="h-40 animate-pulse rounded-2xl bg-soft" />
          <div className="h-64 animate-pulse rounded-2xl bg-soft" />
        </div>
      </Container>
    </div>
  );
}
