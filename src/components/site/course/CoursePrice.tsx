import { formatTaka, cn } from "@/lib/format";
import type { CoursePrice as Price } from "@/types/api";

type Props = { price: Pick<Price, "final" | "actual"> | null; size?: "md" | "lg" | "xl"; className?: string };

/** Final price, with the old price struck through when there is a discount (a course's or a combo's). */
export function CoursePrice({ price, size = "md", className }: Props) {
  if (!price) return <span className={cn("text-sm text-muted", className)}>Price coming soon</span>;

  const isFree = price.final <= 0;
  const hasDiscount = price.final < price.actual;

  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className={cn("font-bold text-brand-purple", { md: "text-lg", lg: "text-2xl", xl: "text-3xl" }[size])}>
        {isFree ? "Free" : formatTaka(price.final)}
      </span>
      {hasDiscount && <s className="text-sm text-muted">{formatTaka(price.actual)}</s>}
    </span>
  );
}

/** "20% OFF" / "৳500 OFF" badge, or null when there is no discount. */
export function discountLabel(price: Price | null): string | null {
  if (!price || price.final >= price.actual || price.actual <= 0) return null;
  if (price.discount_type === "percent") return `${Math.round(price.discount_value)}% OFF`;
  return `${formatTaka(price.actual - price.final)} OFF`;
}
