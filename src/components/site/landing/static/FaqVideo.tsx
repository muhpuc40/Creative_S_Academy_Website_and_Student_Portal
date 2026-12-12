"use client";

import { useState } from "react";
import { PlayIcon } from "@/components/ui/Icons";
import { youtubeEmbedUrl } from "@/lib/course";

/**
 * The FAQ's YouTube video: its thumbnail with a play button; a click swaps in the player right here
 * and it starts (no modal). YouTube loads nothing until then, so the page stays light.
 */
export function FaqVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink shadow-xl shadow-brand/10">
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(`https://youtu.be/${id}`) ?? undefined}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play: ${title}`} className="group absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube's own thumbnail, already small */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="size-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-white/95 text-brand shadow-xl transition group-hover:scale-110">
              <span className="absolute size-16 animate-ping rounded-full bg-white/40" />
              <PlayIcon className="relative size-8" />
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-4 px-4 text-center text-sm font-semibold text-white drop-shadow">{title}</span>
        </button>
      )}
    </div>
  );
}
