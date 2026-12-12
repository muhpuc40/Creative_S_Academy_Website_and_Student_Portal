/** A Settings section: title, one line under it, then its content. */
export function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

/** Green "Saved" or red error line under a form. */
export function FormNote({ note }: { note: { ok: boolean; text: string } | null }) {
  if (!note) return null;
  return (
    <p role="status" className={note.ok ? "text-sm text-green-700" : "text-sm text-red-600"}>
      {note.text}
    </p>
  );
}
