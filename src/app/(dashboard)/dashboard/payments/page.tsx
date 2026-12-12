import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton, LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { formatDate, formatDateTime, formatTaka } from "@/lib/format";
import { orderBadge } from "@/lib/student/labels";
import { studentGet } from "@/lib/student/server";
import type { Order } from "@/types/student";

/** /dashboard/payments : every order the student placed, with what is paid and what is still due. */
export const metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="Payments" subtitle="Your orders, what you've paid and what's still due." />
      <Suspense fallback={<ListSkeleton />}>
        <Orders />
      </Suspense>
    </div>
  );
}

async function Orders() {
  const res = await studentGet("/orders");
  if (res.status !== 200) return <LoadError />;
  const orders = (res.data.data ?? []) as Order[];

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <p className="font-semibold text-ink">No orders yet</p>
        <p className="mt-1 text-sm text-muted">When you enroll in a course, its order and payments show here.</p>
        <LinkButton href={routes.courses} className="mt-5">
          Browse courses
        </LinkButton>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id}>
          <OrderCard order={order} />
        </li>
      ))}
    </ul>
  );
}

function OrderCard({ order }: { order: Order }) {
  const dues = order.items.flatMap((i) => i.installments);
  const canPay = (order.status === "pending" || order.status === "partially_paid") && dues.some((d) => d.status === "unpaid");
  const verifying = dues.some((d) => d.status === "pending");
  const expires = order.status === "pending" ? formatDateTime(order.expires_at) : null;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={routes.order(order)} className="font-semibold text-ink hover:text-brand">
            Order {order.order_no}
          </Link>
          <p className="text-xs text-muted">Placed {formatDate(order.created_at)}</p>
        </div>
        <StatusBadge badge={orderBadge[order.status]} />
      </div>

      <ul className="mt-3 space-y-1 text-sm">
        {order.items.map((item) => (
          <li key={item.course_id} className="text-ink">
            {item.course_title} <span className="text-muted">· {item.batch_name}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-sm text-muted">
          Total <strong className="text-ink">{formatTaka(Number(order.total))}</strong>
          {Number(order.paid_amount) > 0 && <> · Paid {formatTaka(Number(order.paid_amount))}</>}
          {order.due_amount > 0 && order.status !== "expired" && <> · Due {formatTaka(order.due_amount)}</>}
        </p>
        {canPay ? (
          <LinkButton href={routes.order(order)} size="sm">
            Pay now
          </LinkButton>
        ) : (
          <Link href={routes.order(order)} className="text-sm font-semibold text-brand hover:underline">
            View details
          </Link>
        )}
      </div>

      {verifying && <p className="mt-3 text-xs font-medium text-blue-700">A payment is being verified. This usually takes a few hours.</p>}
      {expires && !verifying && <p className="mt-3 text-xs text-amber-800">Pay before {expires}, or this order expires and the seat is released.</p>}
    </div>
  );
}
