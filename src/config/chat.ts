/**
 * Live chat, what differs between the three sites. src/components/chat, src/lib/chat and src/types/chat.ts are the
 * same files in the student website, the affiliate panel and the instructor panel: change one, copy it to the others.
 */
export const chatConfig = {
  /** this site's own route handler, which passes everything on to Laravel */
  api: "/api/student/chat",
  noGroups: "You are not in a group yet. The academy adds you to your batch's group.",
} as const;
