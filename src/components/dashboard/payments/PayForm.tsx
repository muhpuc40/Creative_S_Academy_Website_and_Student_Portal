"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthField, AuthNotice } from "@/components/site/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";
import { cn, formatTaka } from "@/lib/format";
import { fieldError, postStudent } from "@/lib/student/client";
import { methodName } from "@/lib/student/labels";
import type { Installment, Order, PaymentAccount } from "@/types/student";

const settled = (i: Installment) => i.status === "paid" || i.status === "cancelled";

/** The errors without these fields (the student just changed them). */
const without = (errors: Record<string, string>, ...fields: string[]) =>
  Object.fromEntries(Object.entries(errors).filter(([field]) => !fields.includes(field)));

/** Per course, the first due that is not paid yet, if it can be paid now (not while an earlier one is being verified). */
function nextDueIds(order: Order): number[] {
  return order.items.flatMap((item) => {
    const next = item.installments.find((i) => !settled(i));
    return next?.status === "unpaid" ? [next.id] : [];
  });
}

/**
 * Pay one or more dues of an order: send money to one of our accounts, then submit the TrxID. Each course's next due is ticked; later ones can be ticked too (paying ahead), but
 * always in order: 1, then 2, then 3. Laravel checks the same rules and the amount again.
 */
export function PayForm({ order, accounts }: { order: Order; accounts: PaymentAccount[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<number>>(() => new Set(nextDueIds(order)));
  const [accountId, setAccountId] = useState(accounts[0].id);
  const [sender, setSender] = useState("");
  const [trx, setTrx] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);

  const account = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const cash = account.method === "cash";
  const dues = order.items.flatMap((i) => i.installments);
  const amount = Math.round(dues.filter((d) => selected.has(d.id)).reduce((sum, d) => sum + Number(d.amount) * 100, 0)) / 100;

  /** Tick: also ticks the unpaid ones before it. Untick: also unticks the ones after it (same course). */
  const toggle = (list: Installment[], index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (prev.has(list[index].id)) {
        list.slice(index).forEach((i) => next.delete(i.id));
      } else {
        list.slice(0, index + 1).forEach((i) => i.status === "unpaid" && next.add(i.id));
      }
      return next;
    });
    setErrors((e) => without(e, "installment_ids", "amount"));
  };

  const submit = async () => {
    const problems: Record<string, string> = {};
    if (selected.size === 0) problems.installment_ids = "Tick at least one due to pay.";
    if (!cash && !trx.trim()) problems.trx_id = "Enter the transaction ID from your payment.";
    setErrors(problems);
    setMessage(undefined);
    if (Object.keys(problems).length) return;

    setBusy(true);
    const res = await postStudent("payments", {
      order_id: order.id,
      installment_ids: [...selected],
      amount: amount.toFixed(2),
      method: account.method,
      payment_account_id: account.id,
      provider: account.provider,
      sender_account: sender.trim() || null,
      trx_id: cash ? null : trx.trim(),
      note: note.trim() || null,
    });
    if (!res.ok) {
      setBusy(false);
      if (res.status === 401) return;
      const known = ["installment_ids", "amount", "trx_id", "sender_account", "note"];
      const shown = Object.fromEntries(known.flatMap((k) => (fieldError(res.errors, k) ? [[k, fieldError(res.errors, k) as string]] : [])));
      setErrors(shown);
      if (Object.keys(shown).length === 0 || shown.amount || shown.installment_ids) setMessage(shown.amount ?? shown.installment_ids ?? res.message);
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    router.refresh(); // the page now shows "being verified"; this form remounts or goes away
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="font-semibold text-ink">Make a payment</h3>

      {/* 1. dues */}
      <p className="mt-4 text-sm font-medium text-ink">1. What are you paying for?</p>
      <div className="mt-2 space-y-3">
        {order.items.map((item) => {
          const list = item.installments;
          const blockedFrom = list.findIndex((i) => i.status === "pending");
          const open = list.filter((i) => !settled(i));
          if (open.length === 0) return null;
          return (
            <div key={item.course_id} className="rounded-xl border border-line p-3">
              <p className="text-sm font-medium text-ink">{item.course_title}</p>
              <ul className="mt-2 space-y-1.5">
                {list.map((due, index) => {
                  if (settled(due)) return null;
                  const waiting = due.status === "pending";
                  const locked = !waiting && blockedFrom !== -1 && index > blockedFrom;
                  const checked = selected.has(due.id);
                  return (
                    <li key={due.id}>
                      <label className={cn("flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm", waiting || locked ? "text-muted" : "cursor-pointer hover:bg-soft")}>
                        <input
                          type="checkbox"
                          className="size-4 accent-[var(--color-brand,#B528D5)]"
                          checked={checked}
                          disabled={waiting || locked}
                          onChange={() => toggle(list, index)}
                        />
                        <span className="flex-1">
                          {due.title}
                          {waiting && <span className="ml-2 text-xs text-blue-700">being verified</span>}
                          {locked && <span className="ml-2 text-xs">after the one being verified</span>}
                        </span>
                        <span className="font-medium text-ink">{formatTaka(Number(due.amount))}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      {errors.installment_ids && <p className="mt-2 text-sm text-red-600">{errors.installment_ids}</p>}

      <div className="mt-4 flex items-center justify-between rounded-xl bg-soft px-4 py-3">
        <span className="text-sm text-muted">Amount to send</span>
        <span className="text-xl font-bold text-ink">{formatTaka(amount)}</span>
      </div>

      {/* 2. account */}
      <p className="mt-6 text-sm font-medium text-ink">2. Send it to one of our accounts</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {accounts.map((a) => (
          <AccountOption key={a.id} account={a} selected={a.id === account.id} onSelect={() => setAccountId(a.id)} />
        ))}
      </div>
      {account.instructions && <p className="mt-3 whitespace-pre-line rounded-xl bg-soft px-4 py-3 text-sm text-muted">{account.instructions}</p>}

      {/* 3. details */}
      <p className="mt-6 text-sm font-medium text-ink">3. Tell us about your payment</p>
      <form
        method="post"
        noValidate // our own message for the TrxID instead of the browser's bubble
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="mt-3 space-y-4"
      >
        {cash ? (
          <p className="text-sm text-muted">Pay at our office. Submit this form so we know to expect you; the course opens once our staff confirm the payment.</p>
        ) : (
          <>
            <AuthField
              label={account.method === "bank" ? "Bank reference number" : "Transaction ID (TrxID)"}
              name="trx_id"
              value={trx}
              onChange={(e) => {
                setTrx(e.target.value);
                setErrors((e) => without(e, "trx_id"));
              }}
              autoComplete="off"
              maxLength={60}
              required
              error={errors.trx_id}
            />
            <AuthField
              label={account.method === "bank" ? "Your account name or number (optional)" : `Your ${methodName(account.method, account.provider)} number (optional)`}
              name="sender_account"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              inputMode={account.method === "bank" ? undefined : "tel"}
              maxLength={60}
              error={errors.sender_account}
            />
          </>
        )}

        <AuthField label="Note (optional)" name="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} error={errors.note} />

        {message && <AuthNotice tone="error">{message}</AuthNotice>}

        <Button type="submit" size="lg" className="w-full" disabled={busy || selected.size === 0}>
          {busy ? "Submitting…" : `Submit payment of ${formatTaka(amount)}`}
        </Button>
        <p className="text-center text-xs text-muted">We check every payment by hand, usually within a few hours.</p>
      </form>
    </section>
  );
}

function AccountOption({ account, selected, onSelect }: { account: PaymentAccount; selected: boolean; onSelect: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!account.account_no) return;
    try {
      await navigator.clipboard.writeText(account.account_no);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the number is on screen anyway
    }
  };

  return (
    <div
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect())}
      className={cn("cursor-pointer rounded-xl border p-4 text-sm transition", selected ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-line hover:border-brand/40")}
    >
      <p className="flex items-center justify-between gap-2 font-semibold text-ink">
        {methodName(account.method, account.provider)}
        {selected && <CheckIcon className="size-4 text-brand" />}
      </p>
      {account.account_no && (
        <p className="mt-1 flex items-center gap-2">
          <span className="font-mono text-base text-ink">{account.account_no}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              copy();
            }}
            aria-label={copied ? "Copied" : "Copy number"}
            title={copied ? "Copied" : "Copy number"}
            className="grid size-7 place-items-center rounded-md text-muted hover:bg-soft hover:text-brand"
          >
            {copied ? <CheckIcon className="size-4 text-green-600" /> : <CopyIcon className="size-4" />}
          </button>
        </p>
      )}
      {account.account_name && <p className="text-muted">{account.account_name}</p>}
      {account.branch && <p className="text-muted">{account.branch}</p>}
    </div>
  );
}
