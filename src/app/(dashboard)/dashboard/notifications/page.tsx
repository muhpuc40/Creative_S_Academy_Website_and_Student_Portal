import { Suspense } from "react";
import { ListSkeleton, LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { NotificationsFeed } from "@/components/dashboard/notifications/NotificationsFeed";
import { PushSettingsCard } from "@/components/dashboard/notifications/PushSettings";
import { studentGet } from "@/lib/student/server";
import type { NotificationPage } from "@/types/student";

/** /dashboard/notifications : everything the bell has shown, and browser notifications for this device. */
export const metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle title="Notifications" subtitle="Payments, live classes, results and course access." />
      <PushSettingsCard />
      <Suspense fallback={<ListSkeleton />}>
        <FirstPage />
      </Suspense>
    </div>
  );
}

async function FirstPage() {
  const res = await studentGet("/notifications");
  if (res.status !== 200 || !Array.isArray(res.data.data)) return <LoadError />;
  return <NotificationsFeed initial={res.data as NotificationPage} />;
}
