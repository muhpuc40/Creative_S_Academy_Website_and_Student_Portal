"use client";

import type Pusher from "pusher-js";
import { useSyncExternalStore } from "react";
import type { ChatGroup, ChatGroupDetail, ChatGroupList, ChatMember, ChatMessage, ChatPage, ChatPermissions, ChatSettings, FoundPerson, LiveConfig, LiveMessage, MessageInfo } from "@/types/chat";
import { chatApi, ChatError } from "./client";
import { connectLive } from "./live";
import { closeNotification, onChatNotification } from "./notify";
import { duration } from "./text";
import { setUnreadChats } from "./unread";
import { uploadFile } from "./upload";
import { stopVoice } from "./voice";

/*
 * Everything the Live chat page knows. New messages arrive live through Laravel Reverb; while there is no live
 * connection the page asks for them every few seconds instead. The components only show this state and call its
 * functions. It stays in memory while the user is on other pages, so coming back shows the groups at once.
 */

const POLL_MS = 8000;
const EDIT_MS = 15 * 60 * 1000;
const MAX_FILES = 10;
const TYPING_EVERY_MS = 2500; // told again this often while someone writes
const TYPING_LASTS_MS = 4500;
export const MAX_VOICE_SECONDS = 300;

export type Mentionable = { id: number; name: string; avatar: string | null };

/** A file chosen for the next message. `preview`: a picture to show, only in this browser. */
export type Attachment = { key: string; file: File; preview: string | null };

/** A file on its way: it becomes a message when it is up. */
export type Upload = Attachment & {
  groupId: number;
  body: string | null;
  mentions: number[];
  replyToId: number | null;
  voiceSeconds: number | null;
  percent: number;
  error: string;
  uploadId: string | null;
};

/** Someone who is writing or recording now. */
export type Typist = { groupId: number; id: number; name: string; kind: "text" | "voice"; until: number };

type State = {
  /** null = not loaded yet */
  groups: ChatGroup[] | null;
  /** the groups couldn't be loaded */
  failed: boolean;
  /** a live connection */
  connected: boolean;
  /** active status, typing and read receipts: hiding one also hides the others' */
  settings: ChatSettings;
  /** group id -> membership ids that have Live chat open now */
  online: Record<number, number[]>;
  typists: Typist[];
  /** goes up when the open group was loaded again: open lists of members load again too */
  version: number;
  /** the open group; `detail` follows a moment later */
  groupId: number | null;
  detail: ChatGroupDetail | null;
  messages: ChatMessage[];
  pinned: ChatMessage[];
  /** which pinned message the bar shows */
  pinnedAt: number;
  hasMore: boolean;
  loading: boolean;
  loadingOlder: boolean;
  /** new messages while scrolled up */
  unseen: number;
  atBottom: boolean;
  /** goes up when the list must scroll down to the newest message */
  toBottom: number;
  /** a message to scroll to; `n` makes the same one count again */
  jump: { id: number; n: number } | null;
  replyTo: ChatMessage | null;
  editing: ChatMessage | null;
  attachments: Attachment[];
  /** of all groups; they go on while the user is on another page */
  uploads: Upload[];
  error: string;
};

const nothingOpen = {
  groupId: null,
  detail: null,
  messages: [],
  pinned: [],
  pinnedAt: 0,
  hasMore: false,
  loading: false,
  loadingOlder: false,
  unseen: 0,
  atBottom: true,
  jump: null,
  replyTo: null,
  editing: null,
  attachments: [],
  error: "",
} satisfies Partial<State>;

const initial: State = { groups: null, failed: false, connected: false, toBottom: 0, uploads: [], online: {}, typists: [], version: 0,
  settings: { show_active: true, show_typing: true, show_read: true }, ...nothingOpen };

let state: State = initial;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
  if (next.groups) setUnreadChats(next.groups.reduce((sum, g) => sum + (g.is_muted ? 0 : g.unread), 0));
}

export function useChat(): State {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => initial,
  );
}

// ---------------------------------------------------------------------------- the page opens and closes

let running = 0; // goes up with every start and stop: answers for an earlier visit are ignored
let timer: ReturnType<typeof setInterval> | undefined;
let soon: ReturnType<typeof setTimeout> | undefined;
let stopListening = () => {};
let pusher: Pusher | null = null;
let joined = new Map<number, string>(); // group id -> channel
let joinedActive = new Map<number, string>();
let readUpTo = new Map<number, number>();
let myName = "";
let typingTimer: ReturnType<typeof setInterval> | undefined;
let toldAt = 0;

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get("group")) || null;

const onHistory = () => void openGroup(idFromUrl(), false);
const onVisible = () => {
  if (document.hidden) return;
  markRead();
  if (!state.connected) void refresh(false);
};

export function startChat() {
  const visit = ++running;
  window.addEventListener("popstate", onHistory);
  document.addEventListener("visibilitychange", onVisible);
  timer = setInterval(() => !state.connected && !document.hidden && void refresh(false), POLL_MS);

  stopListening = onChatNotification((id) => {
    if (!state.connected) void refresh(false);
    if (id === state.groupId && state.atBottom && !document.hidden) void closeNotification(id); // they are looking at it
  });

  void loadGroups().then((list) => {
    if (list?.live && visit === running) void connect(list.live, list.my_channel, visit);
  });
  void openGroup(idFromUrl(), false);
}

export function stopChat() {
  running++;
  window.removeEventListener("popstate", onHistory);
  document.removeEventListener("visibilitychange", onVisible);
  clearInterval(timer);
  clearTimeout(soon);
  stopListening();
  pusher?.disconnect();
  pusher = null;
  joined = new Map();
  joinedActive = new Map();
  readUpTo = new Map();
  clearInterval(typingTimer);
  stopVoice();
  set({ connected: false, online: {}, typists: [], ...nothingOpen });
}

/** Runs something for the user; what went wrong is shown above the text box. */
async function act<T>(work: () => Promise<T>): Promise<T | undefined> {
  set({ error: "" });
  try {
    return await work();
  } catch (e) {
    set({ error: e instanceof ChatError ? e.message : "Something went wrong. Please try again." });
  }
}

export const clearError = () => set({ error: "" });

// ---------------------------------------------------------------------------- live

async function connect(live: LiveConfig, myChannel: string, visit: number) {
  const client = await connectLive(live).catch(() => null);
  if (!client) return; // the page keeps asking every few seconds
  if (visit !== running) return client.disconnect();

  pusher = client;
  client.connection.bind("state_change", ({ current }: { current: string }) => {
    const back = current === "connected" && !state.connected;
    set(current === "connected" ? { connected: true } : { connected: false, online: {}, typists: [] }); // offline: not known who is there
    if (back) void refresh(); // whatever was missed while offline
  });
  client
    .subscribe(`private-${myChannel}`)
    .bind("groups", () => void loadGroups())
    .bind("settings", (next: ChatSettings) => JSON.stringify(next) !== JSON.stringify(state.settings) && applySettings(next)); // changed in another tab
  subscribe();
}

/** Listens to every group in the list, on its current channel. */
function subscribe() {
  if (!pusher) return;
  const wanted = new Map((state.groups ?? []).map((g) => [g.id, g.channel]));
  for (const [id, channel] of joined) {
    if (wanted.get(id) === channel) continue;
    pusher.unsubscribe(`private-${channel}`);
    joined.delete(id);
  }

  // who is active: a second channel per group, only while the user shows it too
  for (const [id, channel] of joinedActive) {
    if (state.settings.show_active && wanted.get(id) === channel) continue;
    pusher.unsubscribe(activeChannel(channel));
    joinedActive.delete(id);
    set({ online: { ...state.online, [id]: [] } });
  }
  if (state.settings.show_active) {
    for (const [id, channel] of wanted) {
      if (joinedActive.has(id)) continue;
      joinedActive.set(id, channel);
      joinActive(id, activeChannel(channel));
    }
  }

  for (const [id, channel] of wanted) {
    if (joined.has(id)) continue;
    joined.set(id, channel);
    pusher
      .subscribe(`private-${channel}`)
      .bind("message", ({ message, is_new }: { message: LiveMessage; is_new: boolean }) => {
        if (message.sender) doneTyping(id, message.sender.id);
        if (state.groupId === id) receive(message, is_new);
        loadGroupsSoon();
      })
      .bind("read", ({ read_up_to }: { read_up_to: number }) => {
        if (state.groupId === id && state.detail && state.settings.show_read) set({ detail: { ...state.detail, read_up_to } });
      })
      .bind("group", () => void refresh())
      .bind("client-typing", (who: Pick<Typist, "id" | "name" | "kind">) => heardTyping(id, who));
  }
}

const activeChannel = (channel: string) => `presence-${channel.replace("chat.", "chat-active.")}`;

function joinActive(id: number, name: string) {
  type Person = { id: string; info: { id: number } };
  const change = (next: (ids: number[]) => number[]) => set({ online: { ...state.online, [id]: next(state.online[id] ?? []) } });
  pusher
    ?.subscribe(name)
    .bind("pusher:subscription_succeeded", (people: { members: Record<string, Person["info"]> }) => change(() => Object.values(people.members).map((info) => info.id)))
    .bind("pusher:member_added", ({ info }: Person) => change((ids) => [...new Set([...ids, info.id])]))
    .bind("pusher:member_removed", ({ info }: Person) => change((ids) => ids.filter((x) => x !== info.id)));
}

// ---------------------------------------------------------------------------- typing, from browser to browser

/** Tells the others that the user is writing or recording. Call it as often as you like. */
export function tellTyping(kind: Typist["kind"] = "text") {
  const { detail, connected, settings, editing } = state;
  if (!connected || !settings.show_typing || !detail?.can.send || editing || Date.now() - toldAt < TYPING_EVERY_MS) return;
  toldAt = Date.now();
  pusher?.channel(`private-${detail.channel}`)?.trigger("client-typing", { id: detail.my_member_id, name: myName, kind });
}

function heardTyping(groupId: number, { id, name, kind }: Pick<Typist, "id" | "name" | "kind">) {
  if (!state.settings.show_typing) return;
  const typist: Typist = { groupId, id, name: String(name).slice(0, 60), kind, until: Date.now() + TYPING_LASTS_MS };
  set({ typists: [...state.typists.filter((t) => t.groupId !== groupId || t.id !== id), typist] });
  clearInterval(typingTimer);
  typingTimer = setInterval(() => {
    const now = state.typists.filter((t) => t.until > Date.now());
    if (now.length !== state.typists.length) set({ typists: now });
    if (!now.length) clearInterval(typingTimer);
  }, 500);
}

/** Their message is here: they are done. */
function doneTyping(groupId: number, id: number | null) {
  if (state.typists.some((t) => t.groupId === groupId && t.id === id)) set({ typists: state.typists.filter((t) => t.groupId !== groupId || t.id !== id) });
}

// ---------------------------------------------------------------------------- settings

export async function toggleSetting(key: keyof ChatSettings) {
  const result = await act(() => chatApi<{ data: ChatSettings }>("PUT", "/settings", { [key]: !state.settings[key] }));
  if (result) applySettings(result.data);
}

function applySettings(settings: ChatSettings) {
  set({ settings, ...(settings.show_typing ? {} : { typists: [] }) });
  subscribe(); // joins or leaves the "who is active" channels
  void refresh(); // the ticks
}

function loadGroupsSoon() {
  clearTimeout(soon);
  soon = setTimeout(() => void loadGroups(), 400);
}

export async function loadGroups(): Promise<ChatGroupList | null> {
  const visit = running;
  try {
    const list = await chatApi<ChatGroupList>("GET", "/groups");
    if (visit !== running) return null;
    myName = list.my_name;
    set({ groups: list.data, settings: list.settings, failed: false });
    subscribe();
    return list;
  } catch {
    if (visit === running && !state.groups) set({ failed: true }); // else the next refresh tries again
    return null;
  }
}

/** The list, the open group and its newest messages again. `changed` false: only asking, so open lists stay as they are unless there is news. */
export async function refresh(changed = true) {
  await loadGroups();
  const id = state.groupId;
  if (!id) return;
  try {
    const [detail, page] = await loadGroup(id);
    if (state.groupId !== id) return;

    const first = page.data[0]?.id ?? 0;
    const older = state.messages.filter((m) => m.id < first);
    const overlaps = state.messages.some((m) => m.id >= first);
    const latest = state.messages.at(-1)?.id ?? 0;
    set({
      detail: detail.data,
      pinned: page.pinned ?? [],
      pinnedAt: 0,
      messages: [...(page.has_more && overlaps ? older : []), ...page.data, ...cameMeanwhile(page)],
      hasMore: overlaps && older.length ? state.hasMore : page.has_more,
      loading: false,
      version: state.version + (changed || (page.data.at(-1)?.id ?? 0) > latest ? 1 : 0),
      unseen: state.atBottom ? 0 : state.unseen + page.data.filter((m) => m.id > latest && !m.is_mine).length,
      toBottom: state.toBottom + (state.atBottom ? 1 : 0),
    });
    markRead();
  } catch (e) {
    if (e instanceof ChatError && e.status === 404 && state.groupId === id) closeGroup(); // removed from it, or it was deleted
  }
}

const loadGroup = (id: number) =>
  Promise.all([chatApi<{ data: ChatGroupDetail }>("GET", `/groups/${id}`), chatApi<ChatPage>("GET", `/groups/${id}/messages`)]);

/** What came live while this page of messages was loading, so it isn't lost. */
function cameMeanwhile(page: ChatPage): ChatMessage[] {
  const last = page.data.at(-1)?.id ?? 0;
  return state.messages.filter((m) => m.id > last && (m.arrived ?? 0) > Date.now() - 15000);
}

/**
 * A new message, or a changed one. It can come twice: as the answer to sending it, and live. Two people writing
 * at once can arrive in the wrong order. A changed one that isn't on the page (too old, deleted for me) stays out.
 */
function receive(message: LiveMessage | ChatMessage, isNew = false) {
  const me = state.detail?.my_member_id;
  const index = state.messages.findIndex((m) => m.id === message.id);
  const row: ChatMessage = {
    is_mine: message.sender !== null && message.sender.id !== null && message.sender.id === me,
    is_starred: state.messages[index]?.is_starred ?? false,
    arrived: Date.now(),
    ...message,
  };
  const messages = [...state.messages];
  const next: Partial<State> = {};

  if (index >= 0) {
    messages[index] = row;
  } else if (isNew) {
    const after = messages.findIndex((m) => m.id > row.id);
    messages.splice(after < 0 ? messages.length : after, 0, row);
    if (state.atBottom || row.is_mine) Object.assign(next, { unseen: 0, toBottom: state.toBottom + 1 });
    else next.unseen = state.unseen + 1;
  }

  const pinned = state.pinned.filter((m) => m.id !== row.id);
  if (row.is_pinned) pinned.unshift(row);
  set({ ...next, messages, pinned, pinnedAt: 0 });
  if (isNew) markRead();
}

// ---------------------------------------------------------------------------- one group

export async function openGroup(id: number | null, push = true) {
  if (!id) return closeGroup(push);
  if (id === state.groupId && push) return;
  if (push) window.history.pushState(null, "", `?group=${id}`);
  stopVoice();
  set({ ...nothingOpen, groupId: id, loading: true, toBottom: state.toBottom + 1 });

  const opened = await act(async () => {
    const [detail, page] = await loadGroup(id);
    if (state.groupId !== id) return;
    set({
      detail: detail.data,
      messages: [...page.data, ...cameMeanwhile(page)],
      pinned: page.pinned ?? [],
      hasMore: page.has_more,
      loading: false,
      toBottom: state.toBottom + 1,
    });
    markRead();
    return true;
  });
  if (!opened && state.groupId === id) set({ loading: false });
}

export function closeGroup(push = true) {
  if (push && idFromUrl()) window.history.pushState(null, "", window.location.pathname);
  stopVoice();
  set(nothingOpen);
}

export async function loadOlder() {
  const id = state.groupId;
  const first = state.messages[0];
  if (!id || !first || !state.hasMore || state.loadingOlder || state.loading) return;
  set({ loadingOlder: true });
  await act(async () => {
    const page = await chatApi<ChatPage>("GET", `/groups/${id}/messages?before=${first.id}`);
    if (state.groupId === id) set({ messages: [...page.data, ...state.messages], hasMore: page.has_more });
  });
  if (state.groupId === id) set({ loadingOlder: false });
}

/** Shows a message that may be far up: loads everything down from it first. */
export async function jumpTo(id: number) {
  const group = state.groupId;
  await act(async () => {
    const first = state.messages[0]?.id ?? 0;
    if (id < first) {
      const page = await chatApi<ChatPage>("GET", `/groups/${group}/messages?before=${first}&from=${id}`);
      if (state.groupId !== group) return;
      set({ messages: [...page.data, ...state.messages], hasMore: page.has_more });
    }
    if (!state.messages.some((m) => m.id === id)) throw new ChatError("This message is no longer here, or it is too far back.", 404);
    set({ jump: { id, n: (state.jump?.n ?? 0) + 1 } });
  });
}

export function nextPinned() {
  const message = state.pinned[state.pinnedAt];
  if (!message) return;
  set({ pinnedAt: (state.pinnedAt + 1) % state.pinned.length });
  void jumpTo(message.id);
}

/** The list tells where it is; at the bottom the messages count as read. */
export function setAtBottom(atBottom: boolean) {
  if (atBottom === state.atBottom) return;
  set(atBottom ? { atBottom, unseen: 0 } : { atBottom });
  if (atBottom) markRead();
}

export const goToBottom = () => set({ unseen: 0, toBottom: state.toBottom + 1 });

function markRead() {
  const id = state.groupId;
  const last = state.messages.at(-1)?.id;
  if (!id || !last || !state.atBottom || document.hidden || (readUpTo.get(id) ?? 0) >= last) return;
  readUpTo.set(id, last);
  void closeNotification(id);
  if (state.groups) set({ groups: state.groups.map((g) => (g.id === id ? { ...g, unread: 0, mentioned: false } : g)) });
  chatApi("POST", `/groups/${id}/read`, { message_id: last }).then(loadGroupsSoon, () => readUpTo.delete(id));
}

// ---------------------------------------------------------------------------- writing

export const reply = (replyTo: ChatMessage | null) => set({ replyTo, editing: null });

export const edit = (editing: ChatMessage | null) => set({ editing, replyTo: null, attachments: [] });

export function canEdit(m: ChatMessage): boolean {
  return m.is_mine && m.type === "text" && !m.deleted && state.detail?.can.send === true && Date.now() - new Date(m.created_at).getTime() < EDIT_MS;
}

/** Sends the text, or saves the message being edited. False: it didn't work, the text stays in the box. */
export async function submitText(body: string, mentions: number[]): Promise<boolean> {
  const { groupId: id, editing, replyTo } = state;
  const done = await act(async () => {
    const { data } = editing
      ? await chatApi<{ data: ChatMessage }>("PATCH", `/groups/${id}/messages/${editing.id}`, { body, mentions })
      : await chatApi<{ data: ChatMessage }>("POST", `/groups/${id}/messages`, { body, mentions, ...(replyTo ? { reply_to_id: replyTo.id } : {}) });
    toldAt = 0;
    if (state.groupId === id) {
      set({ replyTo: null, editing: null });
      receive(data, !editing);
    }
    loadGroupsSoon();
    return true;
  });
  return done === true;
}

/** Members to mention with @, without the user. */
export async function findPeople(q: string): Promise<Mentionable[]> {
  const { data } = await chatApi<{ data: Mentionable[] }>("GET", `/groups/${state.groupId}/members?q=${encodeURIComponent(q)}`);
  return data.filter((p) => p.id !== state.detail?.my_member_id).slice(0, 8);
}

function change(m: ChatMessage, path: string, body: Record<string, unknown>) {
  const id = state.groupId;
  return act(async () => {
    const { data } = await chatApi<{ data: ChatMessage }>("PUT", `/groups/${id}/messages/${m.id}/${path}`, body);
    if (state.groupId === id) receive(data);
  });
}

export const pin = (m: ChatMessage) => change(m, "pin", { pinned: !m.is_pinned });

export async function star(m: ChatMessage) {
  await change(m, "star", { starred: !m.is_starred });
  set({ version: state.version + 1 }); // an open list of starred messages
}

export function myReaction(m: ChatMessage): string | null {
  const me = state.detail?.my_member_id;
  return m.reactions.find((r) => r.people.some((p) => p.id !== null && p.id === me))?.emoji ?? null;
}

/** The same emoji again takes it back. */
export const react = (m: ChatMessage, emoji: string) => change(m, "reaction", { emoji: myReaction(m) === emoji ? null : emoji });

export async function forward(m: ChatMessage, groupIds: number[]): Promise<boolean> {
  const done = await act(async () => {
    await chatApi("POST", `/groups/${state.groupId}/messages/${m.id}/forward`, { group_ids: groupIds });
    return true;
  });
  if (done) void refresh();
  return done === true;
}

/** Messages with this text or file name, newest first. */
export const searchMessages = (q: string, before?: number) =>
  chatApi<ChatPage>("GET", `/groups/${state.groupId}/browse?q=${encodeURIComponent(q)}${before ? `&before=${before}` : ""}`);

export async function remove(m: ChatMessage, whom: "me" | "everyone") {
  const id = state.groupId;
  await act(async () => {
    const { data } = await chatApi<{ data?: ChatMessage }>("DELETE", `/groups/${id}/messages/${m.id}?for=${whom}`);
    if (state.groupId !== id) return;
    if (data) receive(data);
    else set({ messages: state.messages.filter((x) => x.id !== m.id), pinned: state.pinned.filter((x) => x.id !== m.id), pinnedAt: 0 });
  });
  loadGroupsSoon();
}

/** Pictures and videos, files, links, voice messages or the starred ones; newest first. */
export const browseMessages = (kind: "media" | "files" | "links" | "voice" | "starred", before?: number) =>
  chatApi<ChatPage>("GET", `/groups/${state.groupId}/browse?kind=${kind}${before ? `&before=${before}` : ""}`);

export const messageInfo = async (m: ChatMessage) => (await chatApi<{ data: MessageInfo }>("GET", `/groups/${state.groupId}/messages/${m.id}/info`)).data;

// ---------------------------------------------------------------------------- the group and its members

export const loadMembers = (q: string, page = 1) =>
  chatApi<{ data: ChatMember[]; next_page: number | null }>("GET", `/groups/${state.groupId}/members?q=${encodeURIComponent(q)}&page=${page}`);

/** Changes the open group; the live event does the rest for everyone. True when it worked. */
async function changeGroup(work: (path: string) => Promise<{ data?: unknown } | undefined>): Promise<boolean> {
  const id = state.groupId;
  const done = await act(async () => {
    await work(`/groups/${id}`);
    return true;
  });
  if (done) await refresh(); // also without a live connection
  return done === true;
}

/** Name, description and picture. */
export const saveGroup = (form: FormData) => changeGroup((path) => chatApi("POST", path, form));

export const togglePermission = (key: keyof ChatPermissions) =>
  changeGroup((path) => chatApi("PUT", `${path}/permissions`, { ...state.detail?.permissions, [key]: !state.detail?.permissions[key] }));

/** Only for the user: mute, or pin the chat at the top of the list. */
export const toggleMine = (key: "is_muted" | "is_pinned") => changeGroup((path) => chatApi("PUT", `${path}/mine`, { [key]: !state.detail?.[key] }));

export const setRole = (m: ChatMember) => changeGroup((path) => chatApi("PUT", `${path}/members/${m.id}/role`, { role: m.role === "admin" ? "member" : "admin" }));

export const removeMember = (m: ChatMember) => changeGroup((path) => chatApi("DELETE", `${path}/members/${m.id}`));

/** By a full email or phone number; there is no list of people to search. */
export const findPerson = async (login: string) => (await chatApi<{ data: FoundPerson[] }>("POST", `/groups/${state.groupId}/members/find`, { login })).data;

export const addMember = (person: FoundPerson) => changeGroup((path) => chatApi("POST", `${path}/members`, { user_id: person.user_id }));

export async function leaveGroup() {
  const id = state.groupId;
  const left = await act(async () => {
    await chatApi("POST", `/groups/${id}/leave`, {});
    return true;
  });
  if (!left) return;
  if (state.groupId === id) closeGroup();
  void loadGroups();
}

// ---------------------------------------------------------------------------- files

let allowed: Promise<Record<string, number>> | null = null; // extension -> MB

const newKey = () => `${Date.now()}-${Math.random()}`;

/** The same check as the server, before anything is sent. */
async function fileProblem(file: File): Promise<string | null> {
  allowed ??= chatApi<{ data: Record<string, number> }>("GET", "/file-types").then((r) => r.data);
  const limits = await allowed.catch(() => {
    allowed = null; // asked again next time; the server checks anyway
    return null;
  });
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
  if (!ext) return `${file.name}: the file needs an extension, like .pdf or .zip.`;
  if (!file.size) return `${file.name} is empty.`;
  if (!limits) return null;
  if (!(ext in limits)) return `${file.name}: .${ext} files are not allowed.`;
  if (file.size > limits[ext] * 1024 * 1024) return `${file.name} is larger than ${limits[ext]} MB, the limit for .${ext} files.`;
  return null;
}

/** Chosen, pasted or dropped files: they wait above the text box until the message is sent. */
export async function attach(files: File[]) {
  const id = state.groupId;
  if (!files.length) return;
  set({ error: "", ...(state.editing ? { editing: null } : {}) });
  for (const file of files) {
    const problem = state.attachments.length >= MAX_FILES ? `You can send ${MAX_FILES} files at once.` : await fileProblem(file);
    if (state.groupId !== id) return;
    if (problem) set({ error: problem });
    else set({ attachments: [...state.attachments, { key: newKey(), file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null }] });
  }
}

function forget(preview: string | null) {
  if (preview) URL.revokeObjectURL(preview);
}

export function detach(key: string) {
  forget(state.attachments.find((a) => a.key === key)?.preview ?? null);
  set({ attachments: state.attachments.filter((a) => a.key !== key) });
}

/** Sends the chosen files; the text goes under the first one. */
export function sendAttachments(body: string, mentions: number[]) {
  const { groupId, replyTo } = state;
  if (!groupId) return;
  const uploads = state.attachments.map((a, i) => ({
    ...a,
    groupId,
    body: i === 0 ? body || null : null,
    mentions: i === 0 ? mentions : [],
    replyToId: i === 0 ? (replyTo?.id ?? null) : null,
    voiceSeconds: null,
    percent: 0,
    error: "",
    uploadId: null,
  }));
  set({ attachments: [], replyTo: null, uploads: [...state.uploads, ...uploads], unseen: 0, toBottom: state.toBottom + 1 });
  void runUploads();
}

export async function sendVoice(groupId: number, file: File, seconds: number) {
  const problem = await fileProblem(file);
  if (problem) return set({ error: problem });
  const upload: Upload = { key: newKey(), file, preview: null, groupId, body: null, mentions: [], replyToId: state.replyTo?.id ?? null, voiceSeconds: Math.max(1, seconds), percent: 0, error: "", uploadId: null };
  set({ replyTo: null, uploads: [...state.uploads, upload], unseen: 0, toBottom: state.toBottom + 1 });
  void runUploads();
}

export const showError = (error: string) => set({ error });

/** "Voice message, 0:12" or the file's name */
export const uploadName = (u: Upload) => (u.voiceSeconds ? `Voice message, ${duration(u.voiceSeconds)}` : u.file.name);

const patchUpload = (key: string, next: Partial<Upload>) => set({ uploads: state.uploads.map((u) => (u.key === key ? { ...u, ...next } : u)) });

const beforeLeaving = (e: BeforeUnloadEvent) => e.preventDefault(); // "Leave site?" while something is being sent

let current: { key: string; stop: AbortController } | null = null;

/** One after another, in the order they were chosen. */
async function runUploads() {
  if (current) return;
  window.addEventListener("beforeunload", beforeLeaving);
  for (let job; (job = state.uploads.find((u) => !u.error)); ) {
    const { key, groupId, file } = job;
    const stop = new AbortController();
    current = { key, stop };
    try {
      const uploadId = await uploadFile(groupId, file, job.uploadId, {
        onProgress: (percent) => patchUpload(key, { percent }),
        onStart: (id) => patchUpload(key, { uploadId: id }),
        signal: stop.signal,
      });
      const { data } = await chatApi<{ data: ChatMessage }>("POST", `/groups/${groupId}/messages`, {
        upload_id: uploadId,
        body: job.body,
        mentions: job.mentions,
        ...(job.replyToId ? { reply_to_id: job.replyToId } : {}),
        ...(job.voiceSeconds ? { voice_seconds: job.voiceSeconds } : {}),
      });
      set({ uploads: state.uploads.filter((u) => u.key !== key) });
      forget(job.preview);
      if (state.groupId === groupId) receive(data, true);
      loadGroupsSoon();
    } catch (e) {
      patchUpload(key, { error: e instanceof ChatError ? e.message : "The upload failed." }); // nothing when it was cancelled
    }
  }
  current = null;
  window.removeEventListener("beforeunload", beforeLeaving);
}

export function retryUpload(key: string) {
  patchUpload(key, { error: "" });
  void runUploads();
}

export function cancelUpload(key: string) {
  forget(state.uploads.find((u) => u.key === key)?.preview ?? null);
  set({ uploads: state.uploads.filter((u) => u.key !== key) });
  if (current?.key === key) current.stop.abort();
}
