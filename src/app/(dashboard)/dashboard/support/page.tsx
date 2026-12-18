import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton, LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { LinkButton } from "@/components/ui/Button";
import { ChatIcon, PlusIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { cn, formatDateTime } from "@/lib/format";
import { ticketBadge } from "@/lib/student/labels";
import { studentGet } from "@/lib/student/server";
import type { SupportTicket, TicketPage } from "@/types/student";

/** /dashboard/support : the student's support tickets, newest activity first, and "New ticket". */
export const metadata = { title: "Support" };

export default function SupportPage({ searchParams }: PageProps<"/dashboard/support">) {
  return (
    <div className="space-y-6">
      <PageTitle title="Support" subtitle="Ask us anything about your courses, payments or account. We usually reply within a day.">
        <LinkButton href={routes.newTicket} size="sm">
          <PlusIcon className="size-4" /> New ticket
        </LinkButton>
      </PageTitle>
      <Suspense fallback={<ListSkeleton />}>
        <Tickets searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Tickets({ searchParams }: { searchParams: PageProps<"/dashboard/support">["searchParams"] }) {
  const raw = (await searchParams).page;
  const page = Math.max(1, Number(Array.isArray(raw) ? raw[0] : raw) || 1);

  const res = await studentGet(`/support/tickets?page=${page}`);
  if (res.status !== 200) return <LoadError />;
  const { data: tickets, next_page } = res.data as unknown as TicketPage;

  if (tickets.length === 0 && page === 1) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-soft text-brand">
          <ChatIcon className="size-6" />
        </span>
        <p className="mt-4 font-semibold text-ink">No tickets yet</p>
        <p className="mt-1 text-sm text-muted">Stuck with something? Open a ticket and our team will reply here.</p>
        <LinkButton href={routes.newTicket} className="mt-5">
          Open a ticket
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {tickets.map((ticket) => (
          <li key={ticket.ticket_no}>
            <TicketRow ticket={ticket} />
          </li>
        ))}
      </ul>
      {(page > 1 || next_page) && (
        <div className="flex justify-between text-sm font-semibold">
          {page > 1 ? <Link href={`${routes.support}?page=${page - 1}`} className="text-brand hover:underline">← Newer</Link> : <span />}
          {next_page && <Link href={`${routes.support}?page=${next_page}`} className="text-brand hover:underline">Older →</Link>}
        </div>
      )}
    </div>
  );
}

function TicketRow({ ticket }: { ticket: SupportTicket }) {
  return (
    <Link href={routes.ticket(ticket.ticket_no)} className="flex items-start gap-3 p-4 transition hover:bg-soft sm:items-center sm:gap-4 sm:p-5">
      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full sm:mt-0", ticket.unread && "bg-brand")} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className={`truncate ${ticket.unread ? "font-semibold text-ink" : "font-medium text-ink"}`}>{ticket.subject}</p>
        <p className="mt-0.5 text-xs text-muted">
          {ticket.ticket_no} · {ticket.unread ? <span className="font-semibold text-brand">New reply</span> : `Last reply ${ticket.last_reply_by === "admin" ? "from support" : "from you"}`} ·{" "}
          {formatDateTime(ticket.last_reply_at)}
        </p>
      </div>
      <StatusBadge badge={ticketBadge[ticket.status]} />
    </Link>
  );
}
