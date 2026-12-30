"use client";

import { PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { fileUrl } from "@/lib/chat/client";
import { duration } from "@/lib/chat/text";
import { toggleVoice, useVoice } from "@/lib/chat/voice";
import type { ChatMessage } from "@/types/chat";

export function VoiceMessage({ message: m, groupId }: { message: ChatMessage; groupId: number }) {
  const voice = useVoice();
  const seconds = m.file?.duration ?? 0;
  const mine = voice.id === m.id;
  const playing = mine && voice.playing;

  return (
    <div className="my-1 w-56 max-w-full">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => toggleVoice(groupId, m.id)} aria-label={playing ? "Pause" : "Play voice message"} className="bg-brand-gradient grid size-9 shrink-0 place-items-center rounded-full text-white">
          {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
            <div className="h-full rounded-full bg-brand" style={{ width: `${mine && seconds ? Math.min(100, (voice.time / seconds) * 100) : 0}%` }} />
          </div>
          <p className="mt-1 text-xs tabular-nums text-muted">{duration(mine && voice.time ? voice.time : seconds)}</p>
        </div>
      </div>
      {voice.failed === m.id && (
        <p className="mt-1 text-xs text-muted">
          This browser can&apos;t play it.{" "}
          <a href={fileUrl(groupId, m.id, true)} className="font-semibold text-brand underline">
            Download
          </a>
        </p>
      )}
    </div>
  );
}
