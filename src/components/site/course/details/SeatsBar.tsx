import { UsersIcon } from "@/components/ui/Icons";
import { plural, seatsTakenPercent } from "@/lib/course";
import { cn } from "@/lib/format";

/** "12 seats left of 35" with a bar of the seats taken. Nothing when the batch has no seat limit. */
export function SeatsBar({ batch, className }: { batch: { seat_limit: number | null; seats_left: number | null }; className?: string }) {
  const taken = seatsTakenPercent(batch);
  if (taken === null || batch.seats_left === null) return null;
  const fewSeats = batch.seats_left <= 10;

  return (
    <div className={className}>
      <div className="h-2 overflow-hidden rounded-full bg-soft" aria-hidden>
        <div className="bg-brand-gradient h-full rounded-full" style={{ width: `${Math.max(taken, 4)}%` }} />
      </div>
      <p className={cn("mt-1.5 inline-flex items-center gap-1 text-xs", fewSeats ? "font-semibold text-brand" : "text-muted")}>
        <UsersIcon className="size-3.5" />
        {batch.seats_left > 0 ? `${plural(batch.seats_left, "seat")} left of ${batch.seat_limit}` : "This batch is full"}
      </p>
    </div>
  );
}
