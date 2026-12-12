import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { PayForm } from "@/components/dashboard/payments/PayForm";
import { LinkButton } from "@/components/ui/Button";
import { ArrowUpRightIcon, DownloadIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { getPaymentAccounts } from "@/lib/api/payments";
import { formatDate, formatDateTime, formatTaka } from "@/lib/format";
import { dueBadge, methodName, orderBadge, paymentBadge } from "@/lib/student/labels";
import { studentGet } from "@/lib/student/server";
import type { Order, OrderInvoice, Payment } from "@/types/student";

/**
 * /dashboard/payments/{orderNo} (e.g. CSA-2611-0001) : one order, by its number. What each course costs, which dues are paid,
 * the payment form (send money to one of our accounts, then submit the TrxID),
 * and the payments sent so far with their verification status (a verified one has its invoice).
 */
export const metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/dashboard/payments/[orderNo]">) {
  return (
    <div className="space-y-6">
      <Link href={routes.payments} className="text-sm text-muted hover:text-brand">
        &larr; All payments
      </Link>
      <Suspense fallback={<ListSkeleton rows={2} />}>
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}

async function OrderDetails({ params }: { params: PageProps<"/dashboard/payments/[orderNo]">["params"] }) {
  const { orderNo } = await params; // letters, digits and dashes only, so nothing to decode
  if (!/^[A-Za-z0-9-]{1,30}$/.test(orderNo)) notFound();

  const [orderRes, paymentsRes, accounts] = await Promise.all([
    studentGet(`/orders/${encodeURIComponent(orderNo)}`),
    studentGet("/payments"),
    getPaymentAccounts(),
  ]);
  if (orderRes.status === 404) notFound();
  if (orderRes.status !== 200) return <LoadError />;

  const order = orderRes.data.data as Order;
  const payments = ((paymentsRes.data.data ?? []) as Payment[]).filter((p) => p.order_id === order.id);
  const dues = order.items.flatMap((i) => i.installments);
  const verifying = dues.some((d) => d.status === "pending");
  const payable = (order.status === "pending" || order.status === "partially_paid") && dues.some((d) => d.status === "unpaid");

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-ink">Order {order.order_no}</h2>
          <p className="mt-1 text-sm text-muted">Placed {formatDate(order.created_at)}</p>
        </div>
        <StatusBadge badge={orderBadge[order.status]} />
      </div>

      <StatusMessage order={order} verifying={verifying} />

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h3 className="font-semibold text-ink">What you&apos;re paying for</h3>
        {/* each course at its own price; its dues below are after any combo/voucher discount */}
        <div className="mt-4 space-y-5">
          {order.items.map((item) => (
            <div key={item.course_id}>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <p className="font-medium text-ink">
                  {item.course_title} <span className="font-normal text-muted">· {item.batch_name}</span>
                </p>
                <p className="font-medium text-ink">{formatTaka(Number(item.sale_price))}</p>
              </div>
              <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
                {item.installments.map((due) => (
                  <li key={due.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                    <span className="text-ink">{due.title}</span>
                    <span className="flex items-center gap-3">
                      <span className="font-medium text-ink">{formatTaka(Number(due.amount))}</span>
                      <StatusBadge badge={dueBadge[due.status]} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
          {(Number(order.combo_discount) > 0 || Number(order.voucher_discount) > 0) && <Line label="Subtotal" value={formatTaka(Number(order.subtotal))} />}
          {Number(order.combo_discount) > 0 && <Line label="Combo discount" value={`− ${formatTaka(Number(order.combo_discount))}`} />}
          {Number(order.voucher_discount) > 0 && <Line label="Voucher" value={`− ${formatTaka(Number(order.voucher_discount))}`} />}
          <Line label="Total" value={formatTaka(Number(order.total))} strong />
          <Line label="Paid" value={formatTaka(Number(order.paid_amount))} />
          {order.status !== "expired" && order.status !== "cancelled" && <Line label="Still due" value={formatTaka(order.due_amount)} strong />}
        </dl>
      </section>

      {payable &&
        (accounts.length > 0 ? (
          // remount after a submission (dues change status), so the form starts clean
          <PayForm key={dues.map((d) => d.status).join()} order={order} accounts={accounts} />
        ) : (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Payment details aren&apos;t available right now. Please contact us to complete your payment.
          </p>
        ))}

      <PaymentHistory payments={payments} invoices={order.invoices ?? []} />
    </>
  );
}

function StatusMessage({ order, verifying }: { order: Order; verifying: boolean }) {
  if (order.status === "expired") {
    return (
      <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
        This order expired because no payment arrived in time, so its seat was released. You can enroll again.{" "}
        <Link href={routes.courses} className="font-semibold text-brand hover:underline">
          Browse courses
        </Link>
      </div>
    );
  }
  if (order.status === "paid") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
        <span>Fully paid. Thank you! You&apos;re enrolled.</span>
        <LinkButton href={routes.myCourses} size="sm">
          Go to my courses
        </LinkButton>
      </div>
    );
  }
  if (verifying) {
    return (
      <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
        We received your payment details and are checking them. This usually takes a few hours; the course opens as soon as it&apos;s verified.
      </div>
    );
  }
  const expires = order.status === "pending" ? formatDateTime(order.expires_at) : null;
  if (expires) {
    return (
      <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Your seat is held until <strong>{expires}</strong>. Send the payment and submit its details below before then.
      </div>
    );
  }
  return null;
}

/**
 * The payments sent for this order. A verified one carries its invoice (View on the invoice site, or the PDF);
 * free courses have their own BDT 0 invoice, shown as one more row. Nothing when there's neither.
 */
function PaymentHistory({ payments, invoices }: { payments: Payment[]; invoices: OrderInvoice[] }) {
  const freeInvoice = invoices.find((invoice) => invoice.payment_id === null);
  if (payments.length === 0 && !freeInvoice) return null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="font-semibold text-ink">Payments you sent</h3>
      <ul className="mt-4 divide-y divide-line">
        {payments.map((p) => {
          const invoice = invoices.find((i) => i.payment_id === p.id);
          return (
            <li key={p.id} className="py-3 text-sm first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-ink">
                  {formatTaka(Number(p.amount))} by {methodName(p.method, p.provider)}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  <StatusBadge badge={paymentBadge[p.status]} />
                  {invoice && <InvoiceLinks invoice={invoice} />}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                {formatDateTime(p.created_at)}
                {p.trx_id && <> · TrxID {p.trx_id}</>} · {p.installments.map((i) => i.title).join(", ")}
              </p>
              {p.status === "rejected" && p.reject_reason && <p className="mt-1 text-xs font-medium text-red-700">Reason: {p.reject_reason}</p>}
            </li>
          );
        })}
        {freeInvoice && (
          <li className="py-3 text-sm first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-ink">{formatTaka(0)} · free, nothing to pay</span>
              <InvoiceLinks invoice={freeInvoice} />
            </div>
            <p className="mt-1 text-xs text-muted">{formatDate(freeInvoice.issued_at)}</p>
          </li>
        )}
      </ul>
    </section>
  );
}

/** Opens the invoice on the invoice site (new tab), or downloads it as a PDF. */
function InvoiceLinks({ invoice }: { invoice: OrderInvoice }) {
  const link = "inline-flex h-7 items-center gap-1 rounded-full border border-brand px-3 text-xs font-semibold text-brand transition hover:bg-soft";
  return (
    <span className="flex items-center gap-2">
      <a href={invoice.url} target="_blank" rel="noopener noreferrer" className={link} title={`Invoice ${invoice.invoice_no}`}>
        Invoice <ArrowUpRightIcon className="size-3.5" />
      </a>
      <a href={invoice.download_url} className={link} title={`Download ${invoice.invoice_no} as PDF`}>
        <DownloadIcon className="size-3.5" /> PDF
      </a>
    </span>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between font-semibold text-ink" : "flex justify-between text-muted"}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
