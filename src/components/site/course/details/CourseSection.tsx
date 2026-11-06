import { cn } from "@/lib/format";

type Props = {
  id: string;
  title: string;
  description?: string;
  /** shown on the right of the title (e.g. "Expand all") */
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** One section of the course page. Its id is the SectionNav tab it belongs to. */
export function CourseSection({ id, title, description, action, className, children }: Props) {
  return (
    // scroll-mt: anchor jumps land below the sticky section tabs
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-16 border-b border-line py-10 last:border-b-0", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="text-2xl font-bold text-ink">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
