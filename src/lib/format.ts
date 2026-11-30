const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** 7000 -> "৳7,000" */
export function formatTaka(amount: number): string {
  return `৳${money.format(amount)}`;
}

/** "2026-11-18" -> "18 Nov 2026" (fixed format, so server and browser match) */
export function formatDate(value: string | null): string | null {
  if (!value) return null;
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** ISO time -> "21 Nov 2026, 3:45 PM" in Bangladesh time (fixed zone, so server and browser match). */
export function formatDateTime(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** "Imran Hossain" -> "IH" (avatar placeholders) */
export function initials(name: string | null): string {
  const letters = (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  return letters || "?";
}

/** ISO time -> "Just now", "5 min ago", "3 h ago", "Yesterday", "4 days ago", then "18 Nov 2026". */
export function timeAgo(value: string, now: number = Date.now()): string {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const minutes = Math.floor((now - time) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(new Date(time + 6 * 3600 * 1000).toISOString()) ?? "";   // Bangladesh date
}
