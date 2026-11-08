import { routes } from "@/config/site";
import type { ComboPrice, CoursePrice } from "@/types/api";

/**
 * Something a student can enroll in: a course or a combo.
 * The Enroll buttons, the phone bottom bar and the Meta Pixel events work with this.
 */
export type Offer = {
  /** Meta Pixel content id: "12" for a course, "combo-3" for a combo */
  pixelId: string;
  title: string;
  /** actual = the price before any discount */
  price: { final: number; actual: number } | null;
  href: string;
};

export const courseOffer = (course: { id: number; title: string; price: CoursePrice | null }): Offer => ({
  pixelId: String(course.id),
  title: course.title,
  price: course.price,
  href: routes.enroll(course),
});

export const comboOffer = (combo: { id: number; title: string; price: ComboPrice }): Offer => ({
  pixelId: `combo-${combo.id}`,
  title: combo.title,
  price: { final: combo.price.final, actual: combo.price.courses_total },
  href: routes.enrollCombo(combo),
});

/** 30600 -> 22950 = 25 (% saved). 0 when nothing is saved. */
export function savePercent(price: ComboPrice): number {
  return price.courses_total > 0 ? Math.round((price.you_save / price.courses_total) * 100) : 0;
}
