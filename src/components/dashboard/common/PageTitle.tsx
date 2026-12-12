/** Title + one line under it, at the top of a dashboard page. */
export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold text-ink">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/** "Couldn't load" box for when the API is down. */
export function LoadError() {
  return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">We couldn&apos;t load this right now. Please refresh in a moment.</p>;
}

/** Grey placeholder blocks while a list loads. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  );
}
