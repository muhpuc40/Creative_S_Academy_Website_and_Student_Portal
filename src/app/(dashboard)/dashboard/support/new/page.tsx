import { PageTitle } from "@/components/dashboard/common/PageTitle";
import { NewTicketForm } from "@/components/dashboard/support/NewTicketForm";

/** /dashboard/support/new : open a support ticket. */
export const metadata = { title: "New ticket" };

export default function NewTicketPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle title="New ticket" subtitle="Our team replies here and by email. You'll also get a notification." />
      <NewTicketForm />
    </div>
  );
}
