import Link from "next/link";
import { Suspense } from "react";
import { CheckoutForm, type CheckoutCourse, type CheckoutOffer } from "@/components/site/checkout/CheckoutForm";
import { BackgroundGlow } from "@/components/site/landing/hero/BackgroundGlow";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CartIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { getCombo } from "@/lib/api/combos";
import { getCourse } from "@/lib/api/courses";
import type { Cart } from "@/lib/cart/core";
import { readCart } from "@/lib/cart/server";
import { pageMetadata } from "@/lib/seo";
import type { CourseDetail } from "@/types/api";

/**
 * /checkout : the cart (lib/cart). "Enroll now" on a course adds it here; "Add another course"
 * goes back to /courses to pick more. The cart holds either one combo or a list of courses (what
 * Laravel accepts in one order): enrolling on a combo replaces the courses, and the other way round.
 *
 * Logged-in students only (proxy.ts sends others to /login and back here; the cart is a cookie,
 * so it is still there). The student picks a batch per course and full payment or installments
 * per course, may add a voucher, sees the live price from Laravel, and places the order.
 * Paying happens next, on the order page.
 */
export const metadata = pageMetadata({ title: "Checkout", path: routes.checkout, noIndex: true });

export default function CheckoutPage() {
  return (
    // overflow-clip, not overflow-hidden: hidden makes this section a scroll box and the order summary could no longer stick
    <section className="relative min-h-[70vh] overflow-clip bg-soft pb-12 pt-[calc(var(--nav-h)+1.5rem)] sm:pt-[calc(var(--nav-h)+2rem)]">
      <BackgroundGlow />
      <Container className="relative">
        <Suspense fallback={<CheckoutSkeleton />}>
          <Checkout />
        </Suspense>
      </Container>
    </section>
  );
}

async function Checkout() {
  const offer = await loadOffer(await readCart());

  if (!offer) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-8 text-center shadow-xl shadow-brand/5">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-soft text-brand">
          <CartIcon className="size-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-ink">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted">Find a course you like and press Enroll now. You can add as many courses as you want.</p>
        <LinkButton href={routes.courses} className="mt-6">
          Browse courses
        </LinkButton>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <Link href={routes.courses} className="text-sm text-muted hover:text-brand">
          &larr; Continue browsing
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">Checkout</h1>
      </div>
      <CheckoutForm offer={offer} />
    </>
  );
}

/** Cart -> what the form needs. Course and combo data come from the cached public API. */
async function loadOffer(cart: Cart): Promise<CheckoutOffer | null> {
  if (cart.combo) {
    const combo = await getCombo(cart.combo);
    // the combo API has each course's next batch only; the course details have every open batch
    const courses = combo ? await Promise.all(combo.courses.map((c) => getCourse(c.slug))) : [];
    if (combo && courses.every(Boolean)) {
      return {
        kind: "combo",
        comboId: combo.id,
        title: combo.title,
        courses: courses.map((c) => toCheckoutCourse(c as CourseDetail)),
        unavailable: [],
      };
    }
    // a combo that ended or was switched off
    return { kind: "course", comboId: null, title: "", courses: [], unavailable: [], comboGone: true };
  }

  if (cart.courses.length === 0) return null;
  const details = await Promise.all(cart.courses.map((c) => getCourse(c.slug)));
  const found = details.filter((c): c is CourseDetail => Boolean(c?.price));
  const unavailable = cart.courses.filter((_, i) => !details[i]?.price).map((c) => c.slug);

  return {
    kind: "course",
    comboId: null,
    title: found.map((c) => c.title).join(", "),
    courses: found.map(toCheckoutCourse),
    unavailable,
  };
}

function toCheckoutCourse(course: CourseDetail): CheckoutCourse {
  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    thumbnail: course.thumbnail,
    batches: course.upcoming_batches.map((b) => ({
      id: b.id,
      name: b.name,
      start_date: b.start_date,
      enroll_last_date: b.enroll_last_date,
      seat_limit: b.seat_limit,
      seats_left: b.seats_left,
    })),
    installments: course.payment_plan.length > 1 ? course.payment_plan.length : 0,
  };
}

function CheckoutSkeleton() {
  return (
    <div className="grid animate-pulse gap-6 lg:grid-cols-[1fr_380px]" aria-hidden>
      <div className="space-y-4">
        <div className="h-8 w-48 rounded-lg bg-white" />
        <div className="h-48 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
      </div>
      <div className="h-80 rounded-2xl bg-white" />
    </div>
  );
}
