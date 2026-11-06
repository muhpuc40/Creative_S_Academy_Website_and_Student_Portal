import { StarIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

/** 4.5 -> four full stars and a half one. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, rating - n + 1)) * 100;
        return (
          <span key={n} className="relative size-4">
            <StarIcon className="absolute inset-0 size-4 text-current opacity-25" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <StarIcon className="size-4 text-amber-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
}
