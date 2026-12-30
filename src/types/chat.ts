// Live chat (Laravel /api/v1/{type}/chat/...). People are a membership id, a name and a picture, nothing else.

export type ChatPerson = { id: number | null; name: string; avatar: string | null };

export type ChatMessageType = "text" | "voice" | "image" | "video" | "file" | "system";

export type ChatMessage = {
  id: number;
  type: ChatMessageType;
  body: string | null;
  file: { name: string; mime: string; size: number; duration: number | null } | null;
  /** null for a line of the system ("Rahim left") */
  sender: ChatPerson | null;
  reply_to: { id: number; name: string; type: ChatMessageType; text: string | null; deleted: boolean } | null;
  mentions: { id: number; name: string }[];
  reactions: { emoji: string; people: { id: number | null; name: string }[] }[];
  is_forwarded: boolean;
  is_edited: boolean;
  is_pinned: boolean;
  deleted: "sender" | "admin" | null;
  created_at: string;
  is_mine: boolean;
  is_starred: boolean;
  /** set in the browser: when it came in live */
  arrived?: number;
};

/** A message as a live event brings it: the same for everyone, so without what is personal. */
export type LiveMessage = Omit<ChatMessage, "is_mine" | "is_starred">;

type GroupBase = {
  id: number;
  name: string;
  picture: string | null;
  /** private live channel; it changes when someone leaves or is removed */
  channel: string;
  is_member: boolean;
  is_muted: boolean;
  is_pinned: boolean;
};

export type ChatGroup = GroupBase & {
  can_send: boolean;
  unread: number;
  mentioned: boolean;
  last_message: {
    id: number;
    type: ChatMessageType;
    sender: string | null;
    is_mine: boolean;
    text: string | null;
    deleted: "sender" | "admin" | null;
    created_at: string;
  } | null;
};

export type ChatGroupDetail = GroupBase & {
  description: string | null;
  members_count: number;
  created_at: string;
  read_up_to: number | null;
  my_member_id: number;
  my_role: "admin" | "member";
  permissions: ChatPermissions;
  can: { send: boolean; edit_info: boolean; add_members: boolean; pin: boolean; manage: boolean };
};

export type ChatSettings = { show_active: boolean; show_typing: boolean; show_read: boolean };

/** Where the browser connects for live messages (Laravel Reverb). */
export type LiveConfig = { key: string; host: string; port: number; scheme: string };

export type ChatGroupList = { data: ChatGroup[]; live: LiveConfig | null; settings: ChatSettings; my_channel: string; my_name: string };

export type ChatMember = { id: number; name: string; avatar: string | null; role: "admin" | "member"; is_me: boolean };

/** Someone found by email or phone, to add. `account` only when there are two, to tell them apart. */
export type FoundPerson = { user_id: string; name: string; avatar: string | null; account: string | null; is_member: boolean };

type Reader = { id: number; name: string; avatar: string | null };
/** Who has read a message. read_at is null when it was read before the times were kept. */
export type MessageInfo = { read: (Reader & { read_at: string | null })[]; unread: Reader[] };

/** What ordinary members may do, set by the group admins. */
export type ChatPermissions = Record<"members_can_send" | "members_can_edit_info" | "members_can_add" | "members_can_pin", boolean>;

export type ChatPage = { data: ChatMessage[]; has_more: boolean; pinned?: ChatMessage[] };
