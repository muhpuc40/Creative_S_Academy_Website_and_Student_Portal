import Link from "next/link";
import { Suspense } from "react";
import { AwardIcon, BookIcon, ClipboardIcon, VideoIcon } from "@/components/ui/Icons";
import { JoinNotice } from "@/components/dashboard/common/JoinNotice";
import { PushPrompt } from "@/components/dashboard/notifications/PushPrompt";
import { routes } from "@/config/site";
import { getCurrentStudent } from "@/lib/auth/session";
import { studentGet } from "@/lib/student/server";

// Enrolled courses is live; the other numbers are placeholders until their student APIs are ready.
const CARDS = [
  { label: "Upcoming live classes", icon: VideoIcon },
  { label: "Pending assignments", icon: ClipboardIcon },
  { label: "Certificates", icon: AwardIcon },
];

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="space-y-6">
      <Suspense fallback={<Greeting name={null} />}>
        <StudentGreeting />
      </Suspense>

      {/* a Join link that couldn't open the class comes back here with ?join=reason */}
      <Suspense fallback={null}>
        <JoinNotice searchParams={searchParams} />
      </Suspense>

      {/* asks once per browser to turn on browser notifications */}
      <PushPrompt />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href={routes.myCourses} className="rounded-2xl border border-line bg-surface p-5 transition hover:border-brand/40">
          <span className="grid size-10 place-items-center rounded-xl bg-soft text-brand">
            <BookIcon className="size-5" />
          </span>
          <p className="mt-4 text-3xl font-bold text-ink">
            <Suspense fallback="–">
              <EnrolledCount />
            </Suspense>
          </p>
          <p className="text-sm text-muted">Enrolled courses</p>
        </Link>
        {CARDS.map(({ label, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-5">
            <span className="grid size-10 place-items-center rounded-xl bg-soft text-brand">
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-3xl font-bold text-ink">–</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

async function EnrolledCount() {
  const res = await studentGet("/enrollments");
  return Array.isArray(res.data.data) ? res.data.data.length : "–";
}

async function StudentGreeting() {
  const student = await getCurrentStudent();
  if (!student) {
    return (
      <div>
        <Greeting name={null} />
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          We couldn&apos;t load your account right now. Please refresh in a moment.
        </p>
      </div>
    );
  }
  return <Greeting name={student.name} />;
}

function Greeting({ name }: { name: string | null }) {
  const first = name?.trim().split(/\s+/)[0];
  return (
    <div>
      <h2 className="text-2xl font-bold text-ink">{first ? `Welcome, ${first}` : "Welcome back"}</h2>
      <p className="mt-1 text-sm text-muted">Your learning overview will show here.</p>
    </div>
  );
}
