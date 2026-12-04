"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { AuthNotice } from "@/components/site/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { CalendarIcon, CheckIcon, CloseIcon, PlusIcon, UsersIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import type { PostResult } from "@/lib/auth/client";
import { cart, useCart } from "@/lib/cart/client";
import type { Cart, Plan } from "@/lib/cart/core";
import { cn, formatDate, formatTaka } from "@/lib/format";
import { fieldError, postStudent } from "@/lib/student/client";
import type { Order, Quote } from "@/types/student";

export type CheckoutBatch = {
  id: number;
  name: string;
  start_date: string | null;
  enroll_last_date: string | null;
  seat_limit: number | null;
  seats_left: number | null;
};

export type CheckoutCourse = {
  id: number;
  slug: string;
  title: string;
  thumbnail: string | null;
  /** Batches open for enrollment, soonest first. */
  batches: CheckoutBatch[];
  /** Number of installments the course can be paid in (0 = full payment only). */
  installments: number;
};

export type CheckoutOffer = {
  kind: "course" | "combo";
  comboId: number | null;
  title: string;
  courses: CheckoutCourse[];
  /** Cart courses that can't be bought any more (ended, unpublished, wrong link). */
  unavailable: string[];
  /** The combo in the cart can't be bought any more. */
  comboGone?: boolean;
};

const isFull = (b: CheckoutBatch) => b.seats_left !== null && b.seats_left < 1;
const firstOpenBatch = (c: CheckoutCourse) => c.batches.find((b) => !isFull(b))?.id;

/**
 * The cart at checkout. Pick a batch per course (soonest open one pre-selected) and full /
 * installments per course (a combo is always paid in full), remove courses, add a voucher, and
 * place the order. Every change asks Laravel for a fresh quote, so the numbers shown are exactly
 * what will be charged. Laravel gets: items [{ course_id, batch_id, payment_plan }].
 *
 * The batch and plan choices are saved in the cart, so they stay while the student goes off to
 * add another course. Removing a course re-renders the page from the cart (router.refresh).
 */
export function CheckoutForm({ offer }: { offer: CheckoutOffer }) {
  const router = useRouter();
  const [changing, startChange] = useTransition();
  const liveCart = useCart();
  // Once the order is placed the real cart is emptied (navbar badge), but this form keeps the cart it
  // ordered until the next page opens. Otherwise the emptied cart would change the quote body, ask
  // Laravel again and show "You already have an order..." while the order page loads.
  const [orderedCart, setOrderedCart] = useState<Cart | null>(null);
  const saved = orderedCart ?? liveCart;
  const [voucherInput, setVoucherInput] = useState("");
  const [voucher, setVoucher] = useState(""); // applied code
  const [voucherError, setVoucherError] = useState<string>();
  const [result, setResult] = useState<{ body: object; res: PostResult<Quote> } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string>();

  const body = useMemo(() => {
    const choice = (c: CheckoutCourse) => (offer.kind === "course" ? saved.courses.find((row) => row.slug === c.slug) : undefined);
    return {
      combo_id: offer.comboId,
      items: offer.courses.map((c) => ({ course_id: c.id, batch_id: batchFor(c, choice(c)?.batch), payment_plan: planFor(offer, c, choice(c)?.plan) })),
      voucher_code: voucher || null,
    };
  }, [offer, saved, voucher]);
  const missingBatch = offer.courses.find((c, i) => !body.items[i].batch_id);

  /** Remove a course (or the combo): the page is rendered again from the cart. */
  const refresh = () => startChange(() => router.refresh());

  // A fresh quote for every change. Stale answers (the student changed something meanwhile) are ignored.
  useEffect(() => {
    if (missingBatch) return;
    let active = true;
    postStudent<Quote>("checkout/quote", body).then((res) => {
      if (!active) return;
      const badVoucher = !res.ok ? fieldError(res.errors, "voucher_code") : undefined;
      if (badVoucher) {
        // drop the code and price without it; the message stays under the voucher field
        setVoucherError(badVoucher);
        setVoucher("");
        return;
      }
      setResult({ body, res });
    });
    return () => {
      active = false;
    };
  }, [body, missingBatch]);

  const loading = changing || (!missingBatch && result?.body !== body);
  const quote = result?.res.ok && !loading ? result.res.data : null;
  const quoteError = result && !result.res.ok && !loading ? quoteMessage(result.res) : null;

  const placeOrder = async () => {
    setPlacing(true);
    setPlaceError(undefined);
    const res = await postStudent<{ data: Order }>("checkout/order", body);
    if (!res.ok) {
      setPlacing(false);
      if (res.status !== 401) setPlaceError(quoteMessage(res));
      return;
    }
    const order = res.data.data;
    setOrderedCart(liveCart);
    cart.clear();
    // free (100% voucher): enrolled already. Otherwise the next step is paying.
    router.push(order.status === "paid" ? routes.myCourses : routes.order(order));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-6">
        {(offer.unavailable.length > 0 || offer.comboGone) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span>
              {offer.comboGone
                ? "The combo in your cart isn't available any more."
                : `${offer.unavailable.length === 1 ? "A course" : `${offer.unavailable.length} courses`} in your cart can't be bought any more.`}
            </span>
            <button
              type="button"
              onClick={() => {
                offer.unavailable.forEach((slug) => cart.removeCourse(slug));
                if (offer.comboGone) cart.removeCombo();
                refresh();
              }}
              className="font-semibold underline"
            >
              Remove from cart
            </button>
          </div>
        )}

        {offer.kind === "combo" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-line">
            <span className="text-muted">
              Combo: <strong className="text-ink">{offer.title}</strong>. A combo is bought on its own; adding a course replaces it.
            </span>
            <button
              type="button"
              disabled={changing}
              onClick={() => {
                cart.removeCombo();
                refresh();
              }}
              className="font-semibold text-brand hover:underline"
            >
              Remove combo
            </button>
          </div>
        )}

        {offer.courses.map((course, index) => {
          const row = offer.kind === "course" ? saved.courses.find((r) => r.slug === course.slug) : undefined;
          return (
            <CourseOptions
              key={course.id}
              step={offer.courses.length > 1 ? `${index + 1}. ` : ""}
              course={course}
              batch={body.items[index].batch_id}
              onBatch={(batchId) => cart.setCourse(course.slug, { batch: batchId })}
              plan={offer.kind === "course" && course.installments > 1 ? planFor(offer, course, row?.plan) : null}
              onPlan={(p) => cart.setCourse(course.slug, { plan: p })}
              onRemove={
                offer.kind === "course" && !changing
                  ? () => {
                      cart.removeCourse(course.slug);
                      refresh();
                    }
                  : undefined
              }
            />
          );
        })}

        {offer.kind === "course" && (
          <Link
            href={routes.courses}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/30 bg-white/60 p-4 text-sm font-semibold text-brand transition hover:border-brand/60 hover:bg-white"
          >
            <PlusIcon className="size-4" /> Add another course
          </Link>
        )}

        <Card title="Have a voucher?">
          <form
            method="post"
            onSubmit={(e) => {
              e.preventDefault();
              setVoucherError(undefined);
              setVoucher(voucherInput.trim());
            }}
            className="flex gap-2"
          >
            <input
              name="voucher_code"
              value={voucherInput}
              onChange={(e) => {
                setVoucherInput(e.target.value.toUpperCase());
                setVoucherError(undefined);
              }}
              placeholder="Voucher code"
              autoComplete="off"
              aria-invalid={voucherError ? true : undefined}
              aria-describedby={voucherError ? "voucher-error" : undefined}
              className={cn(
                "h-11 min-w-0 flex-1 rounded-xl border bg-white px-4 text-sm uppercase tracking-wide text-ink outline-none transition placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/15",
                voucherError ? "border-red-400" : "border-line",
              )}
            />
            <Button type="submit" variant="outline" disabled={!voucherInput.trim() || voucherInput.trim() === voucher}>
              Apply
            </Button>
          </form>
          {voucherError && (
            <p id="voucher-error" className="mt-2 text-sm text-red-600">
              {voucherError}
            </p>
          )}
          {quote?.voucher && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-green-700">
              <CheckIcon className="size-4" /> {quote.voucher.code} applied{quote.voucher.title ? `: ${quote.voucher.title}` : ""}
              <button
                type="button"
                onClick={() => {
                  setVoucher("");
                  setVoucherInput("");
                }}
                className="ml-2 font-normal text-muted underline hover:text-brand"
              >
                Remove
              </button>
            </p>
          )}
        </Card>
      </div>

      {/* stays in view like the course page's enroll card: under the navbar, and moving up into its
          place when the navbar slides away on scroll (sticky-under-nav in globals.css) */}
      <aside className="lg:self-stretch">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-xl shadow-brand/5 lg:sticky-under-nav lg:[--sticky-gap:1.5rem]">
        <h2 className="text-lg font-bold text-ink">Order summary</h2>

        {missingBatch ? (
          <p className="mt-4 text-sm text-muted">
            No batch of <strong className="text-ink">{missingBatch.title}</strong> is open for enrollment right now. Please check back soon or contact us.
          </p>
        ) : quoteError ? (
          <div className="mt-4">
            <AuthNotice tone="error">{quoteError}</AuthNotice>
            {/already have an order/i.test(quoteError) && (
              <Link href={routes.payments} className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
                Go to my orders &rarr;
              </Link>
            )}
          </div>
        ) : !quote ? (
          <div className="mt-4 space-y-3" aria-busy>
            <div className="h-4 animate-pulse rounded bg-soft" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-soft" />
            <div className="h-8 animate-pulse rounded bg-soft" />
          </div>
        ) : (
          <Summary quote={quote} />
        )}

        {placeError && (
          <div className="mt-4">
            <AuthNotice tone="error">{placeError}</AuthNotice>
          </div>
        )}

        <Button size="lg" className="mt-5 w-full" disabled={!quote || placing} onClick={placeOrder}>
          {placing ? "Placing order…" : quote && quote.total <= 0 ? "Enroll for free" : "Place order"}
        </Button>
        {quote && quote.total > 0 && (
          <p className="mt-3 text-center text-xs text-muted">Your seat is held for 24 hours. You&apos;ll send the payment on the next page.</p>
        )}
        </div>
      </aside>
    </div>
  );
}

/** The saved batch if it is still open and not full, else the soonest open one. */
function batchFor(course: CheckoutCourse, saved: number | undefined): number | undefined {
  const ok = course.batches.find((b) => b.id === saved && !isFull(b));
  return ok ? ok.id : firstOpenBatch(course);
}

/** Installments only where the course has them (never for a combo). */
function planFor(offer: CheckoutOffer, course: CheckoutCourse, saved: Plan | undefined): Plan {
  return offer.kind === "course" && course.installments > 1 && saved === "installment" ? "installment" : "full";
}

/** Laravel's message, or the first field error (items, combo_id ...) when that says more. */
function quoteMessage(res: Extract<PostResult<unknown>, { ok: false }>): string {
  return fieldError(res.errors, "items") ?? fieldError(res.errors, "combo_id") ?? res.message;
}

function Summary({ quote }: { quote: Quote }) {
  const inParts = quote.items.filter((i) => i.payment_plan === "installment" && i.installments.length > 1);
  // what the first payment covers: the first installment of those courses, the whole price of the others
  const dueNow = quote.items.reduce((sum, i) => sum + (inParts.includes(i) ? i.installments[0].amount : i.net_price), 0);

  return (
    <div className="mt-4 space-y-4 text-sm">
      <ul className="space-y-3">
        {quote.items.map((item) => (
          <li key={item.course_id} className="flex justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-medium text-ink">{item.course_title}</span>
              <span className="block text-xs text-muted">{item.batch_name}</span>
            </span>
            <span className="shrink-0 text-right">
              {item.list_price > item.sale_price && <span className="block text-xs text-muted line-through">{formatTaka(item.list_price)}</span>}
              <span className="font-medium text-ink">{formatTaka(item.sale_price)}</span>
            </span>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-line pt-4">
        <Row label="Subtotal" value={formatTaka(quote.subtotal)} />
        {quote.combo_discount > 0 && <Row label="Combo discount" value={`− ${formatTaka(quote.combo_discount)}`} good />}
        {quote.voucher_discount > 0 && <Row label="Voucher" value={`− ${formatTaka(quote.voucher_discount)}`} good />}
        <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
          <dt>Total</dt>
          <dd>{formatTaka(quote.total)}</dd>
        </div>
      </dl>

      {inParts.length > 0 && (
        <div className="rounded-xl bg-soft p-4">
          {inParts.map((item) => (
            <div key={item.course_id} className="mb-3 last:mb-0">
              <p className="font-semibold text-ink">{quote.items.length > 1 ? `${item.course_title}: installments` : "Your installments"}</p>
              <ol className="mt-2 space-y-1.5">
                {item.installments.map((i) => (
                  <li key={i.sequence} className="flex justify-between gap-3 text-muted">
                    <span>{i.title}</span>
                    <span className="font-medium text-ink">{formatTaka(i.amount)}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <p className="mt-3 border-t border-line pt-3 font-semibold text-ink">Pay now: {formatTaka(Math.round(dueNow * 100) / 100)}</p>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className={good ? "font-medium text-green-700" : "text-ink"}>{value}</dd>
    </div>
  );
}

/** One course of the order: its batch, and (if it has installments) how to pay for it. */
function CourseOptions({
  step,
  course,
  batch: selected,
  onBatch: onSelect,
  plan,
  onPlan,
  onRemove,
}: {
  step: string;
  course: CheckoutCourse;
  batch: number | undefined;
  onBatch: (batchId: number) => void;
  /** null: full payment only (or a combo). */
  plan: Plan | null;
  onPlan: (plan: Plan) => void;
  onRemove?: () => void;
}) {
  return (
    <Card
      action={
        onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Remove ${course.title}`} title="Remove" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-soft hover:text-red-600">
            <CloseIcon className="size-4" />
          </button>
        )
      }
      title={
        <span className="flex items-center gap-3">
          {course.thumbnail && (
            <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-soft">
              <Image src={course.thumbnail} alt="" fill sizes="40px" className="object-cover" />
            </span>
          )}
          <span>
            {step}
            {course.title}
            <span className="block text-sm font-normal text-muted">Choose your batch</span>
          </span>
        </span>
      }
    >
      {course.batches.length === 0 ? (
        <p className="text-sm text-muted">No batch is open for enrollment right now.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {course.batches.map((batch) => {
            const full = isFull(batch);
            const start = formatDate(batch.start_date);
            const last = formatDate(batch.enroll_last_date);
            return (
              <Choice
                key={batch.id}
                selected={selected === batch.id}
                disabled={full}
                onSelect={() => onSelect(batch.id)}
                title={batch.name}
                text={
                  <span className="space-y-1">
                    {start && (
                      <span className="flex items-center gap-1.5">
                        <CalendarIcon className="size-3.5" /> Starts {start}
                      </span>
                    )}
                    {last && <span className="block">Enroll by {last}</span>}
                    {batch.seats_left !== null && (
                      <span className={cn("flex items-center gap-1.5", !full && batch.seats_left <= 10 && "font-semibold text-brand")}>
                        <UsersIcon className="size-3.5" /> {full ? "This batch is full" : `${batch.seats_left} seats left`}
                      </span>
                    )}
                  </span>
                }
              />
            );
          })}
        </div>
      )}

      {plan && (
        <div className="mt-5 border-t border-line pt-5">
          <p className="mb-3 text-sm font-semibold text-ink">How would you like to pay?</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice selected={plan === "full"} onSelect={() => onPlan("full")} title="Pay in full" text="One payment for the whole course." />
            <Choice
              selected={plan === "installment"}
              onSelect={() => onPlan("installment")}
              title={`Pay in ${course.installments} installments`}
              text="Pay the first one now, the rest as the course goes on."
            />
          </div>
        </div>
      )}
    </Card>
  );
}

function Card({ title, action, children }: { title: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A big radio-style option. */
function Choice({
  selected,
  disabled,
  onSelect,
  title,
  text,
}: {
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  title: string;
  text: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
        selected ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-line hover:border-brand/40",
      )}
    >
      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", selected ? "border-brand bg-brand text-white" : "border-line")}>
        {selected && <CheckIcon className="size-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 text-sm">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="mt-1 block text-muted">{text}</span>
      </span>
    </button>
  );
}
