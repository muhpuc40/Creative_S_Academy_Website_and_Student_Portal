/** Soft brand-colored blobs behind the hero. */
export function BackgroundGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -left-32 -top-32 size-96 rounded-full bg-brand/20 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 size-[28rem] rounded-full bg-brand-purple/20 blur-3xl" />
    </div>
  );
}
