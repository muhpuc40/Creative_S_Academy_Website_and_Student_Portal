"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, FileIcon, MicIcon, PaperclipIcon, SendIcon, SmileIcon, TrashIcon } from "@/components/ui/Icons";
import { attach, detach, edit, findPeople, reply, sendAttachments, submitText, tellTyping, useChat, type Mentionable } from "@/lib/chat/store";
import { duration, fileSize, messageLine } from "@/lib/chat/text";
import { cn } from "@/lib/format";
import { Face } from "./Face";
import { EmojiGrid } from "./Reactions";
import { useVoiceRecorder } from "./useVoiceRecorder";

const MAX_LENGTH = 4000;

/** The "@rah" just before the cursor. */
const askedFor = (text: string, cursor: number) => text.slice(0, cursor).match(/(?:^|\s)@([^@\n]{0,30})$/)?.[1] ?? null;

/** On a phone Enter is a new line; with a keyboard it sends (Shift+Enter is a new line). */
const hasKeyboard = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const round = "grid size-10 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-brand";

/** The text box: writes, answers and edits; @ mentions a member; files, emoji and voice. A new one for each group and each edit (`key`). */
export function Composer() {
  const { groupId, editing, replyTo, attachments } = useChat();
  const [draft, setDraft] = useState(editing?.body ?? "");
  const [mentions, setMentions] = useState<{ id: number; name: string }[]>(editing?.mentions ?? []);
  const [people, setPeople] = useState<Mentionable[]>([]);
  const [personAt, setPersonAt] = useState(0);
  const [sending, setSending] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const recorder = useVoiceRecorder(groupId);
  const emojiBox = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const lookup = useRef<ReturnType<typeof setTimeout>>(undefined);
  const text = draft.trim();
  const about = editing ?? replyTo;

  // as high as the text, up to 10rem
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  const replyId = replyTo?.id;
  useEffect(() => {
    if (editing || replyId || hasKeyboard()) input.current?.focus();
  }, [editing, replyId]);

  const files = attachments.length;
  useEffect(() => {
    if (files && hasKeyboard()) input.current?.focus();
  }, [files]);

  useEffect(() => {
    if (!emoji) return;
    const outside = (e: PointerEvent) => !emojiBox.current?.contains(e.target as Node) && setEmoji(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setEmoji(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [emoji]);

  useEffect(() => () => clearTimeout(lookup.current), []);

  const addEmoji = (chosen: string) => {
    const el = input.current;
    if (!el) return;
    const at = el.selectionStart;
    const next = draft.slice(0, at) + chosen + draft.slice(el.selectionEnd);
    el.value = next; // now, so the cursor can be put behind it
    el.focus();
    el.setSelectionRange(at + chosen.length, at + chosen.length);
    setDraft(next);
  };

  /** A picture copied from somewhere. */
  const onPaste = (e: React.ClipboardEvent) => {
    const pasted = [...e.clipboardData.files];
    if (!pasted.length) return;
    e.preventDefault();
    void attach(pasted.map((f) => (f.name === "image.png" ? new File([f], `picture-${Date.now()}.png`, { type: f.type }) : f)));
  };

  const typed = (value: string, cursor: number) => {
    setDraft(value);
    if (value.trim()) tellTyping();
    clearTimeout(lookup.current);
    const q = askedFor(value, cursor);
    if (q === null || mentions.some((p) => q.startsWith(p.name))) return setPeople([]);
    lookup.current = setTimeout(async () => {
      const found = await findPeople(q).catch(() => []);
      const el = input.current;
      if (!el || askedFor(el.value, el.selectionStart) !== q) return; // typed on
      setPeople(found);
      setPersonAt(0);
    }, 150);
  };

  const mention = (person: Mentionable) => {
    const el = input.current;
    if (!el) return;
    const start = el.selectionStart - (askedFor(draft, el.selectionStart) ?? "").length;
    const cursor = start + person.name.length + 1;
    const next = `${draft.slice(0, start)}${person.name} ${draft.slice(el.selectionStart)}`;
    el.value = next; // now, so the cursor can be put behind the name
    el.focus();
    el.setSelectionRange(cursor, cursor);
    setDraft(next);
    setMentions([...mentions, { id: person.id, name: person.name }]);
    setPeople([]);
  };

  const send = async () => {
    if ((!text && !files) || sending) return;
    setPeople([]);
    const ids = mentions.filter((p) => text.includes(`@${p.name}`)).map((p) => p.id);
    if (files) {
      sendAttachments(text, ids);
      setDraft("");
      return setMentions([]);
    }
    setSending(true);
    if (!editing) setDraft(""); // at once; it comes back if it didn't work
    const done = await submitText(text, ids);
    setSending(false);
    if (done) setMentions([]);
    else if (!editing) setDraft((now) => (now ? `${text}\n${now}` : text));
    if (hasKeyboard()) input.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (people.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        return setPersonAt((personAt + (e.key === "ArrowDown" ? 1 : -1) + people.length) % people.length);
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        return mention(people[personAt]);
      }
      if (e.key === "Escape") return setPeople([]);
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && hasKeyboard()) {
      e.preventDefault();
      void send();
    } else if (e.key === "Escape" && about) {
      cancel();
    }
  };

  const cancel = () => (editing ? edit(null) : reply(null));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      {about && (
        <div className="mb-2 flex items-center gap-3 rounded-lg border-l-4 border-brand bg-soft px-3 py-2 text-xs">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-brand">{editing ? "Edit message" : `Reply to ${about.is_mine ? "yourself" : about.sender?.name}`}</p>
            <p className="truncate text-muted">{messageLine(about)}</p>
          </div>
          <button type="button" onClick={cancel} aria-label="Cancel" className="text-muted hover:text-ink">
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}

      {people.length > 0 && (
        <ul role="listbox" aria-label="Members" className="absolute inset-x-3 bottom-full z-10 mb-1 max-h-64 overflow-y-auto rounded-xl border border-line bg-surface py-1 shadow-lg sm:right-auto sm:w-72">
          {people.map((person, i) => (
            <li key={person.id} role="option" aria-selected={i === personAt}>
              <button type="button" onClick={() => mention(person)} onMouseEnter={() => setPersonAt(i)} className={cn("flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-ink", i === personAt && "bg-soft")}>
                <Face src={person.avatar} name={person.name} className="size-7 text-xs" />
                <span className="truncate">{person.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {files > 0 && (
        <ul aria-label="Files to send" className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {attachments.map((a) => (
            <li key={a.key} className="relative flex h-16 shrink-0 items-center gap-2 rounded-xl bg-soft p-2 pr-8 text-xs">
              {a.preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- a file of this browser
                <img src={a.preview} alt="" className="size-12 rounded-lg object-cover" />
              ) : (
                <span className="grid size-10 place-items-center rounded-lg bg-surface text-brand">
                  <FileIcon />
                </span>
              )}
              <span className="max-w-40">
                <span className="block truncate font-medium text-ink">{a.file.name}</span>
                <span className="block text-muted">{fileSize(a.file.size)}</span>
              </span>
              <button type="button" onClick={() => detach(a.key)} aria-label={`Remove ${a.file.name}`} className="absolute right-1 top-1 rounded-full p-1 text-muted hover:bg-line hover:text-ink">
                <CloseIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {emoji && (
        <div ref={emojiBox} className="absolute bottom-full left-3 z-10 mb-1 max-h-64 w-80 overflow-y-auto rounded-xl border border-line bg-surface p-2 shadow-lg">
          <EmojiGrid onChoose={addEmoji} />
        </div>
      )}

      {recorder.seconds !== null && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => recorder.stop(false)} aria-label="Delete the recording" className={cn(round, "text-muted hover:bg-soft hover:text-ink")}>
            <TrashIcon />
          </button>
          <p className="flex flex-1 items-center gap-2 text-sm text-ink">
            <span className="size-2.5 animate-pulse rounded-full bg-red-600" aria-hidden /> Recording <span className="tabular-nums">{duration(recorder.seconds)}</span>
          </p>
          <button type="button" onClick={() => recorder.stop(true)} aria-label="Send the recording" className={cn(round, "bg-brand-gradient text-white")}>
            <SendIcon />
          </button>
        </div>
      )}

      <div className={cn("flex items-end gap-1", recorder.seconds !== null && "hidden")}>
        {/* phones have emoji on their own keyboard */}
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setEmoji(!emoji)} aria-label="Emoji" aria-expanded={emoji} className={cn(round, "hidden text-muted hover:bg-soft hover:text-ink sm:grid")}>
          <SmileIcon />
        </button>
        {!editing && (
          <label title="Attach files" className={cn(round, "cursor-pointer text-muted focus-within:outline-2 focus-within:outline-brand hover:bg-soft hover:text-ink")}>
            <PaperclipIcon />
            <input
              type="file"
              multiple
              aria-label="Attach files"
              className="sr-only"
              onChange={(e) => {
                void attach([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <textarea
          ref={input}
          value={draft}
          onChange={(e) => typed(e.target.value, e.target.selectionStart)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          rows={1}
          maxLength={MAX_LENGTH}
          placeholder={files ? "Add a text" : "Write a message"}
          aria-label="Message"
          className="mx-1 block max-h-40 min-w-0 flex-1 resize-none rounded-2xl bg-soft px-4 py-2.5 text-base text-ink placeholder:text-muted focus:outline-2 focus:outline-brand sm:text-sm"
        />
        {text || files || editing ? (
          <button type="submit" disabled={(!text && !files) || sending} aria-label="Send" className={cn(round, "bg-brand-gradient text-white transition disabled:opacity-40")}>
            <SendIcon />
          </button>
        ) : (
          <button type="button" onClick={() => void recorder.start()} aria-label="Record a voice message" className={cn(round, "bg-brand-gradient text-white")}>
            <MicIcon />
          </button>
        )}
      </div>
    </form>
  );
}
