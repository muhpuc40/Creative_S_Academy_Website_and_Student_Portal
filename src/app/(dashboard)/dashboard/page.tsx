import { Suspense } from "react";
import { AwardIcon, BookIcon, ClipboardIcon, VideoIcon } from "@/components/ui/Icons";
import { getCurrentStudent } from "@/lib/auth/session";

// The numbers are placeholders until the student APIs (my courses, classes, ...) are ready.
const CARDS = [
  { label: "Enrolled courses", icon: BookIcon },
  { label: "Upcoming live classes", icon: VideoIcon },
  { label: "Pending assignments", icon: ClipboardIcon },
  { label: "Certificates", icon: AwardIcon },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<Greeting name={null} />}>
        <StudentGreeting />
      </Suspense>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map(({ label, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-5">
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
