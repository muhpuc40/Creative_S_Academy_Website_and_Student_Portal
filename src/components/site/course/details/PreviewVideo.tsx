"use client";

import Image from "next/image";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { PlayIcon } from "@/components/ui/Icons";
import { youtubeEmbedUrl } from "@/lib/course";
import { cn } from "@/lib/format";

type Props = {
  url: string;
  title: string;
  thumbnail: string | null;
  /** "lg" = the big course preview, "sm" = a free lesson in the curriculum */
  size?: "lg" | "sm";
  className?: string;
};

/** A thumbnail with a play button. Click = the video plays in a modal (an MP4 link or a YouTube link). */
export function PreviewVideo({ url, title, thumbnail, size = "lg", className }: Props) {
  const [open, setOpen] = useState(false);
  const youtube = youtubeEmbedUrl(url);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play: ${title}`}
        className={cn("group relative block w-full overflow-hidden bg-ink", size === "lg" ? "aspect-video" : "aspect-video rounded-lg", className)}
      >
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes={size === "lg" ? "(min-width: 1024px) 384px, 100vw" : "200px"}
            className="object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
        ) : (
          <span className="bg-brand-gradient absolute inset-0" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <span className="absolute inset-0 grid place-items-center">
          <span
            className={cn(
              "grid place-items-center rounded-full bg-white/95 text-brand shadow-xl transition group-hover:scale-110",
              size === "lg" ? "size-16" : "size-10",
            )}
          >
            {/* a pulsing ring draws the eye to the big preview */}
            {size === "lg" && <span className="absolute size-16 animate-ping rounded-full bg-white/40" />}
            <PlayIcon className={cn("relative", size === "lg" ? "size-8" : "size-5")} />
          </span>
        </span>
        {size === "lg" && (
          <span className="absolute inset-x-0 bottom-3 text-center text-sm font-semibold text-white drop-shadow">Watch the course preview</span>
        )}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} label={title} className="max-w-4xl overflow-hidden bg-ink shadow-2xl">
        <div className="aspect-video">
          {youtube ? (
            <iframe
              src={youtube}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="size-full"
            />
          ) : (
            <video src={url} controls autoPlay playsInline controlsList="nodownload" className="size-full bg-black" />
          )}
        </div>
        <p className="px-5 py-3 text-sm font-medium text-white">{title}</p>
      </Modal>
    </>
  );
}
