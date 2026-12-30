import { LiveChat } from "@/components/chat/LiveChat";

/** /dashboard/live-chat : the student's group chats (?group=5 opens one). Everything loads in the browser. */
export const metadata = { title: "Live chat" };

export default function LiveChatPage() {
  return <LiveChat />;
}
