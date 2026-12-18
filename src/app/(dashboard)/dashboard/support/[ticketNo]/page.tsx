import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { CloseTicketButton } from "@/components/dashboard/support/CloseTicketButton";
import { ReplyForm } from "@/components/dashboard/support/ReplyForm";
import { FileIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { cn, formatDateTime } from "@/lib/format";
import { ticketBadge } from "@/lib/student/labels";
import { studentGet } from "@/lib/student/server";
import { fileSize } from "@/lib/support/files";
import type { SupportTicketDetail, TicketAttachment, TicketMessage } from "@/types/student";

/**
 * /dashboard/support/{ticketNo} (e.g. TKT-2612-0001) : one ticket, by its number. The conversation
 * (the student on the right, support on the left), a reply box while it's not closed, and Close.
 * Opening it marks support's replies as read.
 */
export const metadata = { title: "Support ticket" };

export default function TicketPage({ params }: PageProps<"/dashboard/support/[ticketNo]">) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Suspense fallback={<ListSkeleton rows={2} />}>
        <Ticket params={params} />
      </Suspense>
    </div>
  );
}

async function Ticket({ params }: { params: PageProps<"/dashboard/support/[ticketNo]">["params"] }) {
  const { ticketNo } = await params;
  if (!/^TKT-\d{4}-\d{4,}$/.test(ticketNo)) notFound();

  const res = await studentGet(`/support/tickets/${ticketNo}`);
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const ticket = res.data.data as SupportTicketDetail;
  const closed = ticket.status === "closed";

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-words text-xl font-bold text-ink sm:text-2xl">{ticket.subject}</h2>
          <p className="mt-1 text-sm text-muted">
            {ticket.ticket_no} · Opened {formatDateTime(ticket.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge badge={ticketBadge[ticket.status]} />
          {!closed && <CloseTicketButton ticketNo={ticket.ticket_no} />}
        </div>
      </div>

      <ol className="space-y-4">
        {ticket.messages.map((message) => (
          <li key={message.id}>
            <Bubble message={message} />
          </li>
        ))}
      </ol>

      {closed ? (
        <div className="rounded-2xl border border-line bg-surface p-5 text-center text-sm text-muted">
          This ticket was closed{ticket.closed_at ? ` on ${formatDateTime(ticket.closed_at)}` : ""}. Need more help?{" "}
          <Link href={routes.newTicket} className="font-semibold text-brand hover:underline">
            Open a new ticket
          </Link>
          .
        </div>
      ) : (
        <ReplyForm ticketNo={ticket.ticket_no} />
      )}
    </>
  );
}

function Bubble({ message }: { message: TicketMessage }) {
  const mine = message.from === "user";
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[80%]",
          mine ? "rounded-br-md bg-brand-gradient text-white" : "rounded-bl-md border border-line bg-surface text-ink",
        )}
      >
        <p className={cn("text-xs", mine ? "text-white/80" : "text-muted")}>
          <span className="font-semibold">{mine ? "You" : `${message.author} · Support`}</span> · {formatDateTime(message.created_at)}
        </p>
        <p className="mt-1 whitespace-pre-line break-words text-sm">{message.message}</p>
        {message.attachments.length > 0 && (
          <div className="mt-3 flex flex-wrap items-start gap-2">
            {message.attachments.map((file) => (
              <Attachment key={file.id} file={file} mine={mine} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Attachment({ file, mine }: { file: TicketAttachment; mine: boolean }) {
  const href = `/api/student/support/attachments/${file.id}`;
  if (file.is_image) {
    return (
      <a href={href} target="_blank" rel="noopener" title={file.name} className="block overflow-hidden rounded-lg ring-1 ring-black/10">
        {/* a private file through our own route handler, so next/image can't fetch it */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={href} alt={file.name} loading="lazy" className="h-24 w-32 object-cover" />
      </a>
    );
  }
  return (
    <a
      href={href}
      className={cn(
        "flex max-w-full items-center gap-2 rounded-lg px-3 py-2 text-xs",
        mine ? "bg-white/15 text-white hover:bg-white/25" : "bg-soft text-ink hover:text-brand",
      )}
    >
      <FileIcon className="size-4 shrink-0" />
      <span className="min-w-0 truncate font-medium">{file.name}</span>
      <span className="shrink-0 opacity-70">{fileSize(file.size)}</span>
    </a>
  );
}
