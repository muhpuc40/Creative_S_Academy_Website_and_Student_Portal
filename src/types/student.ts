// The signed-in student's own data (Laravel /api/v1/student/...). Money comes as strings ("6000.00")
// from Laravel's decimal columns, so always read it through Number().
import type { Renewal } from "@/types/learn";

export type Money = string | number;

export type InstallmentStatus = "unpaid" | "pending" | "paid" | "cancelled";
export type OrderStatus = "pending" | "partially_paid" | "paid" | "expired" | "cancelled";

export type Installment = {
  id: number;
  sequence: number;
  title: string;
  amount: Money;
  status: InstallmentStatus;
  due_before_module_id: number | null;
  paid_at: string | null;
};

export type OrderItem = {
  course_id: number;
  course_title: string | null;
  batch_id: number;
  batch_name: string | null;
  payment_plan: "full" | "installment";
  list_price: Money;
  sale_price: Money;
  combo_discount: Money;
  voucher_discount: Money;
  net_price: Money;
  status: string;
  installments: Installment[];
};

export type Order = {
  id: number;
  order_no: string;
  status: OrderStatus;
  subtotal: Money;
  combo_discount: Money;
  voucher_discount: Money;
  total: Money;
  paid_amount: Money;
  due_amount: number;
  expires_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  items: OrderItem[];
  /** only on one order (GET orders/{no}): one per verified payment, plus a BDT 0 one for free courses */
  invoices?: OrderInvoice[];
  created_at: string;
};

export type OrderInvoice = {
  invoice_no: string;
  /** null = the BDT 0 invoice of the free courses */
  payment_id: number | null;
  amount: Money;
  issued_at: string;
  /** the public invoice page (on the invoice site) and its PDF */
  url: string;
  download_url: string;
};

export type Payment = {
  id: number;
  order_id: number;
  order_no: string | null;
  method: "mfs" | "bank" | "cash";
  provider: string | null;
  sender_account: string | null;
  trx_id: string | null;
  amount: Money;
  paid_at: string | null;
  status: "pending" | "verified" | "rejected";
  reject_reason: string | null;
  verified_at: string | null;
  installments: { id: number; course_title: string | null; sequence: number; title: string; amount: Money }[];
  created_at: string;
};

export type PaymentAccount = {
  id: number;
  method: "mfs" | "bank" | "cash";
  provider: string | null;
  account_no: string | null;
  account_name: string | null;
  branch: string | null;
  instructions: string | null;
};

export type Enrollment = {
  id: number;
  enrolled_at: string | null;
  /** learning progress, 0-100 */
  progress_percent: number;
  completed_at: string | null;
  /** videos, recordings and resources lock after this (null = never) */
  access_expires_at: string | null;
  /** false = the access period has ended */
  has_access: boolean;
  renewal: Renewal;
  course: { id: number; title: string | null; slug: string | null; thumbnail: string | null };
  batch: { id: number; name: string | null; start_date: string | null };
  order_id: number | null;
  order_no: string | null;
  payment_plan: "full" | "installment" | null;
  dues: {
    paid: number;
    total: number;
    next: { id: number; title: string; amount: Money; status: InstallmentStatus } | null;
  };
};

/** POST checkout/quote (and what the checkout page shows before the order is placed). */
export type Quote = {
  items: {
    course_id: number;
    course_title: string;
    batch_id: number;
    batch_name: string;
    payment_plan: "full" | "installment";
    list_price: number;
    sale_price: number;
    combo_discount: number;
    voucher_discount: number;
    net_price: number;
    installments: { sequence: number; title: string; amount: number }[];
  }[];
  combo: { id: number; title: string } | null;
  voucher: { code: string; title: string | null } | null;
  subtotal: number;
  combo_discount: number;
  voucher_discount: number;
  total: number;
};

/** One message on the notification bell (GET /api/v1/student/notifications). */
export type StudentNotification = {
  id: string;
  /** payment_verified | payment_rejected | courses_opened | access_extended | access_ending |
   *  exam_result | assignment_graded | class_added | class_changed | class_cancelled */
  kind: string;
  title: string;
  body: string;
  /** a path on this website, e.g. /dashboard/payments/CSA-2611-0001 */
  url: string;
  read: boolean;
  created_at: string;
};

export type NotificationPage = { data: StudentNotification[]; unread: number; next_page: number | null };

/** Comes with GET me: the bell's badge, and browser notifications for this login. */
export type NotificationSummary = { unread: number; push_available: boolean; push_enabled: boolean };

/** A signed-in device (GET /devices), shown in Settings. */
export type Device = {
  id: number;
  device_name: string | null;
  platform: string | null;
  browser: string | null;
  /** "Dhaka, Bangladesh"; null for a local address or when unknown */
  location: string | null;
  last_used_at: string | null;
  is_current: boolean;
};

export type TicketStatus = "open" | "answered" | "closed";

/** A file on a support message; `id` downloads through /api/student/support/attachments/{id}. */
export type TicketAttachment = { id: number; name: string; mime: string; size: number; is_image: boolean };

/** One message of a ticket: the student's own (from "user") or support's (from "admin"). */
export type TicketMessage = {
  id: number;
  from: "user" | "admin";
  /** "You", or the admin's name */
  author: string;
  message: string;
  created_at: string;
  attachments: TicketAttachment[];
};

/** A support ticket in the list. open = waiting for support, answered = support replied. */
export type SupportTicket = {
  ticket_no: string;
  subject: string;
  status: TicketStatus;
  status_label: string;
  last_reply_at: string;
  last_reply_by: "user" | "admin";
  /** support replied since the student last opened it */
  unread: boolean;
  created_at: string;
};

export type SupportTicketDetail = SupportTicket & { closed_at: string | null; messages: TicketMessage[] };

export type TicketPage = { data: SupportTicket[]; next_page: number | null; unread: number };

/** One of the student's certificates (/dashboard/certificates). Dates are "YYYY-MM-DD". */
export type MyCertificate = {
  certificate_no: string;
  course: string;
  batch: string;
  completed_on: string;
  issued_on: string;
  /** its public page: /certificate/{token} */
  url: string;
  /** the certificate itself, for the preview */
  html: string;
};
