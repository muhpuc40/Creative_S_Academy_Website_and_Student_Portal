// The enrolled student's course pages (Laravel /api/v1/student/learn/{slug}/... and the action
// endpoints). Times are ISO strings; marks and money are numbers.

export type ItemType = "recorded" | "live" | "exam" | "assignment" | "resources";

/**
 * Why an item can't be opened: payment_locked | previous_incomplete | not_released |
 * access_expired | inactive | not_enrolled (null = it can be opened).
 */
export type LockReason = string;

/** An item in any list (outline, resources, continue). */
export type LearnItem = {
  id: number;
  type: ItemType;
  title: string;
  done: boolean;
  excused: boolean;
  can_open: boolean;
  reason: LockReason | null;
  /** recorded videos only: when the batch's schedule releases it */
  available_at: string | null;
};

export type ModuleRef = { id: number | null; title: string | null };

export type ModuleSummary = {
  id: number;
  title: string;
  week: number | null;
  objective: string | null;
  done: number;
  total: number;
  percent: number;
  can_open: boolean;
  reason: LockReason | null;
};

export type Stage = {
  id: number;
  title: string;
  description: string | null;
  duration_days: number | null;
  done: number;
  total: number;
  percent: number;
  can_open: boolean;
  modules?: (ModuleSummary & { items: LearnItem[] })[];
};

/** What unlocks the modules that are still locked: the next installment. */
export type Unlock = {
  from_module: { id: number; title: string };
  installment: { id: number; title: string; amount: number; status: "unpaid" | "pending" | "paid" | "cancelled" };
  order_no: string | null;
} | null;

export type EnrollmentAccess = {
  id: number;
  access_expires_at: string | null;
  /** false = videos, recordings and resources are locked (access ended) */
  has_access: boolean;
  completed_at: string | null;
};

export type Outline = {
  course: { id: number; title: string; slug: string };
  batch: { name: string | null; code: string | null };
  enrollment: EnrollmentAccess;
  progress_percent: number;
  unlock: Unlock;
  stages: (Stage & { modules: (ModuleSummary & { items: LearnItem[] })[] })[];
};

/** Renewal of course access (My courses and the course home). */
export type Renewal = {
  can_renew: boolean;
  /** not_offered | not_needed | too_early | pending */
  reason: string | null;
  opens_at: string | null;
  fee: number | null;
  days: number | null;
  pending_order_no: string | null;
};

export type ClassBlock = {
  id: number;
  starts_at: string;
  ends_at: string;
  opens_at: string;
  status: "scheduled" | "held" | "cancelled" | "rescheduled";
  platform: string | null;
  ended: boolean;
  can_join_now: boolean;
  /** too_early | ended | no_link | cancelled | an access reason */
  join_reason: string | null;
  my_attendance: { status: AttendanceStatus; first_joined_at: string | null } | null;
  has_recording: boolean;
  resume_at: number | null;
};

export type SubmissionBlock = {
  file_name: string | null;
  submitted_at: string | null;
  is_late: boolean;
  status: "submitted" | "graded" | "absent";
  marks_obtained: number | null;
  total_marks: number | null;
  feedback: string | null;
};

export type ExamBlock = {
  id: number;
  title: string;
  starts_at: string;
  ends_at: string;
  closes_at: string;
  duration_minutes: number;
  total_marks: number;
  status: "scheduled" | "running" | "finished" | "cancelled";
  can_submit: boolean;
  /** not_open | closed | cancelled | already_submitted | an access reason */
  submit_reason: string | null;
  result_published: boolean;
  my_submission: SubmissionBlock | null;
};

export type AssignmentBlock = {
  id: number;
  title: string;
  assigned_at: string;
  due_at: string;
  allow_late: boolean;
  total_marks: number;
  status: "draft" | "published" | "closed";
  can_submit: boolean;
  /** not_open | closed | graded | an access reason */
  submit_reason: string | null;
  my_submission: SubmissionBlock | null;
};

/** An item on the module page, with the block for its type. */
export type ItemDetail = LearnItem & {
  video?: { name: string | null; thumbnail: string | null; has_video: boolean; resume_at: number | null };
  resource?: { name: string | null };
  class?: ClassBlock | null;
  exam?: ExamBlock | null;
  assignment?: AssignmentBlock | null;
};

export type ModulePage = ModuleSummary & {
  stage: { id: number; title: string };
  unlock: Unlock;
  items: ItemDetail[];
};

export type NextClass = ClassBlock & { item_id: number; title: string; module: ModuleRef };

export type Deadline = {
  type: "assignment" | "exam";
  assignment_id?: number;
  exam_id?: number;
  item_id: number;
  title: string;
  module: ModuleRef;
  at: string;
  can_open: boolean;
};

export type Overview = {
  course: { id: number; title: string; slug: string; thumbnail: string | null; level: string | null };
  batch: {
    id: number | null;
    name: string | null;
    code: string | null;
    start_date: string | null;
    approx_end_date: string | null;
    status: string | null;
    instructor: { name: string; designation: string | null; avatar: string | null } | null;
  };
  enrollment: EnrollmentAccess & { enrolled_at: string | null; progress_percent: number };
  renewal: Renewal;
  dues: { paid: number; total: number };
  unlock: Unlock;
  counts: Record<ItemType, { done: number; total: number }>;
  continue: (LearnItem & { module: ModuleRef }) | null;
  next_class: NextClass | null;
  deadlines: Deadline[];
  stages: Stage[];
  learning_outcomes: string[];
};

export type ScheduleEvent = {
  type: "live" | "recorded" | "exam" | "assignment";
  class_id?: number;
  exam_id?: number;
  assignment_id?: number;
  item_id: number;
  title: string;
  module: ModuleRef;
  done: boolean;
  starts_at: string;
  ends_at: string | null;
  status: string;
};

export type Schedule = { upcoming: ScheduleEvent[]; past: ScheduleEvent[] };

export type ResultRow = {
  type: "exam" | "assignment";
  item_id: number;
  exam_id?: number;
  assignment_id?: number;
  title: string;
  module: ModuleRef;
  total_marks: number;
  /** submitted | graded | absent | missed | not_submitted */
  status: string;
  submitted_at: string | null;
  is_late: boolean;
  result_published: boolean | null;
  marks_obtained: number | null;
  feedback: string | null;
};

export type Results = {
  summary: { marks_obtained: number; total_marks: number; percent: number | null; marked: number; count: number };
  items: ResultRow[];
};

export type AttendanceStatus = "present" | "late" | "excused" | "absent" | "ongoing";

export type Attendance = {
  summary: { present: number; late: number; excused: number; absent: number; percent: number | null };
  classes: {
    class_id: number;
    item_id: number;
    title: string;
    module: ModuleRef;
    starts_at: string;
    status: AttendanceStatus;
    first_joined_at: string | null;
  }[];
};

export type ResourceRow = LearnItem & { module: ModuleRef };

/** A signed or external link (videos, files): signed ones expire after 2 hours. */
export type MediaLink = { type: "file" | "external"; url: string | null; expires_at: string | null };

/** The formats a student may upload (extension -> MB, System > File types) and the largest of them. */
export type UploadRules = { max_mb: number; formats: Record<string, number> };

export type SubmissionDetail = SubmissionBlock & { file_size: number | null; file: MediaLink | null };

/** GET assignments/{id} */
export type AssignmentDetail = {
  id: number;
  title: string;
  instruction: string | null;
  assigned_at: string;
  due_at: string;
  allow_late: boolean;
  total_marks: number;
  file: MediaLink | null;
  can_submit: boolean;
  reason: string | null;
  late_if_submitted_now: boolean;
  my_submission: SubmissionDetail | null;
  upload: UploadRules;
};

/** GET exams/{id}: the paper appears once the exam has started. */
export type ExamDetail = {
  id: number;
  title: string;
  instruction: string | null;
  starts_at: string;
  ends_at: string;
  closes_at: string;
  duration_minutes: number;
  total_marks: number;
  status: string;
  paper: MediaLink | null;
  can_submit: boolean;
  reason: string | null;
  result_published: boolean;
  my_submission: SubmissionDetail | null;
  upload: UploadRules;
};

/** GET items/{id}/play and classes/{id}/recording */
export type PlayLink = MediaLink & { name: string | null; resume_at: number | null };

/** GET dashboard: one course on the student's home page (soonest first in each list). */
export type DashboardCourse = {
  course: { title: string; slug: string; thumbnail: string | null };
  batch: { name: string | null };
  enrollment: { id: number; progress_percent: number; completed_at: string | null; has_access: boolean };
  /** false = nothing done yet ("Get started" rather than "Continue") */
  started: boolean;
  continue: (LearnItem & { module: ModuleRef }) | null;
  classes: (ClassBlock & DashboardRef)[];
  exams: (ExamBlock & DashboardRef)[];
  assignments: (AssignmentBlock & DashboardRef)[];
};

/** Where a dashboard row opens: its item in the classroom. `title` is the item's name. */
export type DashboardRef = { item_id: number; title: string; module: ModuleRef };
