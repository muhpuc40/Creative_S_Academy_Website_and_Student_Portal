import type { ChatGroup, ChatMessage } from "@/types/chat";

/** "3:45 PM", in the time of the student's own device */
export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function dayName(iso: string): string {
  const date = new Date(iso);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** For the list of groups: the time today, else the day. */
export function listTime(iso: string): string {
  const day = dayName(iso);
  return day === "Today" ? clockTime(iso) : day;
}

export function deletedText(m: { deleted: "sender" | "admin" | null; is_mine: boolean }): string {
  if (m.deleted === "admin") return "This message was deleted by an admin";
  return m.is_mine ? "You deleted this message" : "This message was deleted";
}

/** One line for a message: its text, or what the file is. */
export function messageLine(m: ChatMessage): string {
  if (m.body) return m.body;
  if (m.type === "image") return "Photo";
  if (m.type === "video") return "Video";
  if (m.type === "voice") return "Voice message";
  return m.file?.name ?? "";
}

/** The line under a group's name in the list. */
export function groupPreview(group: ChatGroup): string {
  const m = group.last_message;
  if (!m) return "No messages yet";
  if (m.deleted) return deletedText(m);
  if (m.type === "system") return m.text ?? "";
  return `${m.is_mine ? "You" : m.sender}: ${m.text ?? ""}`;
}

export function fileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1).replace(".0", "")} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1).replace(".0", "")} GB`;
}

/** 75 -> "1:15" */
export function duration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** "Rahim is typing…", or empty */
export function typingText(typists: { groupId: number; name: string; kind: "text" | "voice" }[], groupId: number | null): string {
  const people = typists.filter((t) => t.groupId === groupId);
  if (!people.length) return "";
  if (people.length === 1) return `${people[0].name} ${people[0].kind === "voice" ? "is recording a voice message…" : "is typing…"}`;
  return people.length === 2 ? `${people[0].name} and ${people[1].name} are typing…` : `${people.length} people are typing…`;
}

export const links = (m: ChatMessage): string[] => textParts(m).filter((p) => p.kind === "link").map((p) => p.text);

export function startsDay(messages: ChatMessage[], index: number): boolean {
  return index === 0 || dayName(messages[index - 1].created_at) !== dayName(messages[index].created_at);
}

/** The sender's name and picture: only above the first of several messages in a row. */
export function startsRow(messages: ChatMessage[], index: number): boolean {
  const previous = messages[index - 1];
  const m = messages[index];
  return startsDay(messages, index) || !previous.sender || previous.sender.id !== m.sender?.id || previous.sender.name !== m.sender?.name;
}

/** The text in pieces: plain, link, @name. Rendered by React, so nothing in it can become HTML. */
export function textParts(m: ChatMessage): { kind: "text" | "link" | "mention"; text: string }[] {
  const names = [...m.mentions].sort((a, b) => b.name.length - a.name.length).map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean);
  const pattern = new RegExp(`(https?://[^\\s<]+[^\\s<.,;:!?)])${names.length ? `|(@(?:${names.join("|")}))` : ""}`, "g");
  const text = m.body ?? "";
  const parts: ReturnType<typeof textParts> = [];
  let at = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > at) parts.push({ kind: "text", text: text.slice(at, match.index) });
    parts.push({ kind: match[1] ? "link" : "mention", text: match[0] });
    at = match.index + match[0].length;
  }
  if (at < text.length) parts.push({ kind: "text", text: text.slice(at) });
  return parts;
}
