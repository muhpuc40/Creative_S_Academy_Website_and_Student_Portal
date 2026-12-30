// The classroom's main panel for each kind of item (server components with small client parts).
import { buttonClasses, LinkButton } from "@/components/ui/Button";
import { DownloadIcon, FileIcon, LiveIcon, LockIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { cn, formatDateTime } from "@/lib/format";
import { fileSize, lockMessage, marks, platformName, resultBadge, timeLabel, timeRange } from "@/lib/learn/labels";
import type { AssignmentDetail, ExamDetail, ItemDetail, LearnItem, MediaLink, SubmissionBlock, Unlock } from "@/types/learn";
import { Empty, UnlockNotice } from "../bits";
import { RenewButton } from "../RenewButton";
import { ClassClock, TimeLeft } from "../TimeLeft";
import { OpenResourceButton } from "./OpenResourceButton";
import { UploadBox } from "./UploadBox";
import { VideoPlayer } from "./VideoPlayer";

/** What every panel may need besides its item. */
export type PanelContext = {
  enrollmentId: number;
  /** false = the access period ended (videos, recordings and resources are locked) */
  hasAccess: boolean;
  /** the next item of the course (the video's "Mark complete & next") */
  nextHref: string | null;
  /** what unlocks the module, when an unpaid installment keeps it locked */
  unlock: Unlock;
  /** previous_incomplete: the video to finish first */
  previousVideo: { href: string; title: string } | null;
};

/** Why the item can't be opened, and what to do about it (pay, finish a video, wait, renew). */
export function LockNotice({ item, ctx }: { item: Pick<LearnItem, "reason" | "available_at">; ctx: PanelContext }) {
  if (item.reason === "payment_locked" && ctx.unlock) return <UnlockNotice unlock={ctx.unlock} />;

  return (
    <div className="rounded-2xl bg-soft/70 px-6 py-8 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-surface text-brand-purple">
        <LockIcon className="size-6" />
      </span>
      <p className="mx-auto mt-4 max-w-md text-sm text-ink">{lockMessage(item.reason, item.available_at)}</p>
      {item.reason === "not_released" && item.available_at && (
        <p className="mt-2 text-sm text-muted">
          Opens in <TimeLeft to={item.available_at} refreshAtEnd className="font-semibold text-ink tabular-nums" />
        </p>
      )}
      {item.reason === "previous_incomplete" && ctx.previousVideo && (
        <LinkButton href={ctx.previousVideo.href} size="sm" className="mt-5 max-w-full">
          <span className="truncate">Go to “{ctx.previousVideo.title}”</span>
        </LinkButton>
      )}
      {item.reason === "access_expired" && <RenewButton enrollmentId={ctx.enrollmentId} className="mt-5" />}
    </div>
  );
}

/** Label / value rows (when, duration, marks ...). */
function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 rounded-2xl bg-soft/60 p-5 text-sm sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
          <dd className="mt-0.5 font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Notice({ tone = "grey", children }: { tone?: "grey" | "amber" | "blue" | "green"; children: React.ReactNode }) {
  const tones = {
    grey: "bg-slate-100 text-slate-700",
    amber: "bg-amber-50 text-amber-900",
    blue: "bg-blue-50 text-blue-800",
    green: "bg-green-50 text-green-800",
  };
  return <div className={cn("rounded-xl px-4 py-3 text-sm", tones[tone])}>{children}</div>;
}

function Instructions({ text }: { text: string }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-ink">Instructions</h4>
      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink/90">{text}</p>
    </div>
  );
}

/** A signed file (2 hours) or an outside link, opened in a new tab. */
function FileLink({ link, label }: { link: MediaLink; label: string }) {
  if (!link.url) return null;
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={buttonClasses("outline", "sm")}>
      <DownloadIcon className="size-4" /> {label}
    </a>
  );
}

// ---- videos and resources ---------------------------------------------------------------------

export function VideoPanel({ item, ctx }: { item: ItemDetail; ctx: PanelContext }) {
  if (!item.video?.has_video) return <Empty>The video for this lesson isn&apos;t uploaded yet.</Empty>;
  return <VideoPlayer key={item.id} target={{ kind: "item", id: item.id }} done={item.done} nextHref={ctx.nextHref} poster={item.video.thumbnail} />;
}

export function ResourcePanel({ item }: { item: ItemDetail }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-soft/60 p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-brand-purple">
          <FileIcon className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium text-ink">{item.resource?.name ?? item.title}</p>
          <p className="text-xs text-muted">{item.done ? "You've opened this." : "Opens in a new tab. Opening it marks it as done."}</p>
        </div>
      </div>
      <OpenResourceButton itemId={item.id} done={item.done} />
    </div>
  );
}

// ---- live classes ----------------------------------------------------------------------------

export function LivePanel({ item, ctx }: { item: ItemDetail; ctx: PanelContext }) {
  const cls = item.class;
  if (!cls) return <Empty>This class isn&apos;t scheduled for your batch yet.</Empty>;

  const cancelled = cls.status === "cancelled" || cls.join_reason === "cancelled";
  const mine = cls.my_attendance;

  return (
    <div className="space-y-5">
      <Facts
        rows={[
          ["When", timeRange(cls.starts_at, cls.ends_at)],
          ["Where", platformName(cls.platform) ?? "Online"],
        ]}
      />

      {cancelled ? (
        <Notice>This class was cancelled.</Notice>
      ) : !cls.ended ? (
        <>
          {cls.can_join_now ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line p-5">
              <a href={routes.classJoin(cls.id)} target="_blank" rel="noopener" className={buttonClasses("primary", "md")}>
                <LiveIcon className="size-5" /> Join class
              </a>
              <p className="text-sm text-muted">
                <ClassClock startsAt={cls.starts_at} endsAt={cls.ends_at} />
              </p>
            </div>
          ) : cls.join_reason === "too_early" ? (
            <Notice tone="blue">
              You can join from {timeLabel(cls.opens_at)}, 15 minutes before the class: in{" "}
              <TimeLeft to={cls.opens_at} refreshAtEnd className="font-semibold tabular-nums" />.
            </Notice>
          ) : cls.join_reason === "no_link" ? (
            <Notice tone="amber">The meeting link isn&apos;t ready yet. Please reload this page a little before the class starts.</Notice>
          ) : (
            <Notice tone="amber">{lockMessage(cls.join_reason)}</Notice>
          )}
          <p className="text-xs text-muted">Join opens 15 minutes before the start. Joining more than 10 minutes after the start counts as late.</p>
          {mine?.first_joined_at && (
            <Notice tone="green">
              You joined at {timeLabel(mine.first_joined_at)}
              {mine.status === "late" && " (late)"}.
            </Notice>
          )}
        </>
      ) : (
        <>
          <AttendanceNote attendance={mine} />
          <div>
            <h4 className="mb-3 text-sm font-semibold text-ink">Class recording</h4>
            {!cls.has_recording ? (
              <Empty>The recording appears here once it&apos;s uploaded.</Empty>
            ) : ctx.hasAccess ? (
              <VideoPlayer key={`class-${cls.id}`} target={{ kind: "recording", id: cls.id }} done={item.done} nextHref={ctx.nextHref} />
            ) : (
              <LockNotice item={{ reason: "access_expired", available_at: null }} ctx={ctx} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AttendanceNote({ attendance }: { attendance: NonNullable<ItemDetail["class"]>["my_attendance"] }) {
  if (!attendance) return <Notice>You didn&apos;t join this class. You can watch the recording below when it&apos;s ready.</Notice>;
  if (attendance.status === "excused") return <Notice tone="blue">You were excused from this class.</Notice>;
  if (attendance.status === "absent") return <Notice>You were marked absent from this class.</Notice>;
  return (
    <Notice tone="green">
      You attended this class{attendance.first_joined_at && <> (joined at {timeLabel(attendance.first_joined_at)})</>}
      {attendance.status === "late" && ", marked late"}.
    </Notice>
  );
}

// ---- exams and assignments ---------------------------------------------------------------------

type Mine = SubmissionBlock & { file_size?: number | null; file?: MediaLink | null };

/** My submission: the file, when, late or not, and the marks once they're out (out of `total`). */
function Submission({ mine, kind, published, total }: { mine: Mine; kind: "exam" | "assignment"; published: boolean; total: number }) {
  const marked = mine.marks_obtained !== null;

  return (
    <div className="rounded-2xl border border-line p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-ink">{kind === "exam" ? "Your answer" : "Your submission"}</h4>
        <StatusBadge badge={resultBadge(mine.status, kind, published)} />
      </div>

      {mine.status !== "absent" && (
        <div className="mt-3 space-y-1 text-sm">
          {mine.file_name && (
            <p className="flex min-w-0 items-center gap-2 text-ink">
              <FileIcon className="size-4 shrink-0 text-brand-purple" />
              {mine.file?.url ? (
                <a href={mine.file.url} target="_blank" rel="noopener noreferrer" className="truncate font-medium hover:text-brand hover:underline">
                  {mine.file_name}
                </a>
              ) : (
                <span className="truncate font-medium">{mine.file_name}</span>
              )}
              {mine.file_size ? <span className="shrink-0 text-muted">({fileSize(mine.file_size)})</span> : null}
            </p>
          )}
          {mine.submitted_at && (
            <p className="text-muted">
              Handed in {formatDateTime(mine.submitted_at)}
              {mine.is_late && <span className="font-medium text-amber-700"> · late</span>}
            </p>
          )}
        </div>
      )}

      {marked ? (
        <div className="mt-4 rounded-xl bg-green-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-green-800">Marks</p>
          <p className="mt-1 text-2xl font-bold text-ink">
            {marks(mine.marks_obtained)} <span className="text-base font-medium text-muted">/ {mine.total_marks ?? total}</span>
          </p>
          {mine.feedback && <p className="mt-2 whitespace-pre-line text-sm text-ink/90">{mine.feedback}</p>}
        </div>
      ) : mine.status === "absent" ? null : (
        <p className="mt-3 text-sm text-muted">
          {kind === "exam" ? "Your marks appear here once the result is published." : "Your marks appear here once your work is marked."}
        </p>
      )}
    </div>
  );
}

export function ExamPanel({ item, detail }: { item: ItemDetail; detail: ExamDetail | null }) {
  const exam = item.exam;
  if (!exam) return <Empty>This exam isn&apos;t scheduled for your batch yet.</Empty>;

  const mine: Mine | null = detail?.my_submission ?? exam.my_submission;
  const reason = exam.submit_reason;
  const cancelled = exam.status === "cancelled" || reason === "cancelled";

  return (
    <div className="space-y-5">
      <Facts
        rows={[
          ["When", timeRange(exam.starts_at, exam.ends_at)],
          ["Duration", `${exam.duration_minutes} minutes`],
          ["Total marks", exam.total_marks],
          ["Hand in by", timeLabel(exam.closes_at)],
        ]}
      />
      {detail?.instruction && <Instructions text={detail.instruction} />}

      {cancelled ? (
        <Notice>This exam was cancelled.</Notice>
      ) : reason === "not_open" ? (
        <Notice tone="blue">
          The question paper and the answer upload appear here when the exam starts: in{" "}
          <TimeLeft to={exam.starts_at} refreshAtEnd className="font-semibold tabular-nums" />.
        </Notice>
      ) : (
        <>
          {detail?.paper && <FileLink link={detail.paper} label="Question paper" />}

          {exam.can_submit && detail && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink">Your answer</h4>
              <p className="text-sm text-muted">
                The exam ends at {timeLabel(exam.ends_at)}. Upload your answer by {timeLabel(exam.closes_at)}:{" "}
                <TimeLeft to={exam.closes_at} refreshAtEnd className="font-semibold text-ink tabular-nums" /> left.
              </p>
              <UploadBox
                target={{ exam_id: exam.id }}
                submitPath={`exams/${exam.id}/answer`}
                rules={detail.upload}
                label="Submit answer"
                note="You can submit only once: check your file first."
              />
            </div>
          )}

          {mine ? (
            <Submission mine={mine} kind="exam" published={exam.result_published} total={exam.total_marks} />
          ) : reason === "closed" ? (
            <Notice>The exam is over. You didn&apos;t submit an answer.</Notice>
          ) : null}
        </>
      )}
    </div>
  );
}

export function AssignmentPanel({ item, detail }: { item: ItemDetail; detail: AssignmentDetail | null }) {
  const work = item.assignment;
  if (!work) return <Empty>This assignment isn&apos;t set for your batch yet.</Empty>;

  const mine: Mine | null = detail?.my_submission ?? work.my_submission;
  const reason = work.submit_reason;

  return (
    <div className="space-y-5">
      <Facts
        rows={[
          ["Set on", formatDateTime(work.assigned_at)],
          ["Due", <>{formatDateTime(work.due_at)}{work.allow_late && <span className="font-normal text-muted"> (late work accepted)</span>}</>],
          ["Total marks", work.total_marks],
        ]}
      />
      {detail?.instruction && <Instructions text={detail.instruction} />}
      {detail?.file && <FileLink link={detail.file} label="Download the brief" />}

      {reason === "not_open" && <Notice tone="blue">This assignment opens on {formatDateTime(work.assigned_at)}.</Notice>}

      {mine && <Submission mine={mine} kind="assignment" published total={work.total_marks} />}

      {work.can_submit && detail && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-ink">{mine ? "Replace your file" : "Hand in your work"}</h4>
          {detail.late_if_submitted_now ? (
            <Notice tone="amber">The deadline has passed. If you hand in now, it counts as late.</Notice>
          ) : (
            <p className="text-sm text-muted">
              Due in <TimeLeft to={work.due_at} refreshAtEnd className="font-semibold text-ink tabular-nums" />.
            </p>
          )}
          <UploadBox
            target={{ assignment_id: work.id }}
            submitPath={`assignments/${work.id}/submission`}
            rules={detail.upload}
            label={mine ? "Upload new file" : "Upload"}
            note="You can replace your file until the deadline, unless it's already marked."
          />
        </div>
      )}

      {reason === "closed" && !mine && <Notice>Submissions closed on {formatDateTime(work.due_at)}. You didn&apos;t hand in this assignment.</Notice>}
    </div>
  );
}
