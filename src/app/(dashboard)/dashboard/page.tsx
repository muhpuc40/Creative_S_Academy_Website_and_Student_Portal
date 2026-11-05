import { BookIcon, ClipboardIcon, VideoIcon, AwardIcon } from "@/components/ui/Icons";

// Placeholder until auth and the student APIs are ready.
const CARDS = [
  { label: "Enrolled courses", icon: BookIcon },
  { label: "Upcoming live classes", icon: VideoIcon },
  { label: "Pending assignments", icon: ClipboardIcon },
  { label: "Certificates", icon: AwardIcon },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-ink">Welcome back</h2>
        <p className="mt-1 text-sm text-muted">Your learning overview will show here.</p>
      </div>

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
