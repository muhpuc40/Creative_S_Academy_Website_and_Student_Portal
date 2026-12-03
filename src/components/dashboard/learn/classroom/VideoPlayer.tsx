"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { completeVideo, getVideoLink, saveVideoPosition, type VideoTarget } from "@/lib/learn/client";
import { clock } from "@/lib/learn/labels";
import type { PlayLink } from "@/types/learn";

/** Laravel takes 2 position saves a minute per student: never closer together than this. */
const SAVE_GAP_MS = 31_000;
/** While the video plays, its position is saved this often (also on pause and on leaving). */
const SAVE_EVERY_MS = 60_000;
/** The last save of each kind, shared by every player on the page (the limit is per student). */
const lastSaveAt: Record<VideoTarget["kind"], number> = { item: 0, recording: 0 };

type Props = {
  /** a recorded video (item) or a live class's recording (recording) */
  target: VideoTarget;
  done: boolean;
  /** the next item of the course, for "Mark complete & next" */
  nextHref: string | null;
  poster?: string | null;
};

/**
 * Plays a course video. Uploaded videos come from a signed link (valid 2 hours, fetched when the
 * player opens and again if it runs out) with the download button and right-click menu turned off.
 * YouTube, Vimeo and Google Drive links are embedded; other links open in a new tab.
 *
 * Uploaded videos resume where the student left off: the position is saved about once a minute
 * while playing, and on pause / leaving. "Mark as complete" is always the student's own click.
 */
export function VideoPlayer({ target, done, nextHref, poster }: Props) {
  const router = useRouter();
  const { kind, id } = target;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [link, setLink] = useState<PlayLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resumedFrom, setResumedFrom] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const seekTo = useRef<{ time: number; play: boolean } | null>(null); // applied once the video's length is known
  const playing = useRef(false);
  const played = useRef(false); // nothing to save until the student has pressed play
  const lastSent = useRef<number | null>(null);
  const relinkedAt = useRef(0);

  const isDone = done || completed;

  useEffect(() => {
    let alive = true;
    getVideoLink({ kind, id }).then((res) => {
      if (!alive) return;
      if (!res.ok) return setError(res.message);
      if (!res.data.url) return setError("This video isn't available yet.");
      const resume = res.data.resume_at ?? 0;
      lastSent.current = resume;
      if (resume > 5) seekTo.current = { time: resume, play: false };
      setLink(res.data);
    });
    return () => {
      alive = false;
    };
  }, [kind, id]);

  /** Saves where the student is (if they've played, it changed, and the last save was long enough ago). */
  const save = useCallback(
    (video: HTMLVideoElement, leaving = false) => {
      const seconds = Math.floor(video.currentTime);
      if (!played.current || !Number.isFinite(seconds) || seconds === lastSent.current) return;
      if (Date.now() - lastSaveAt[kind] < SAVE_GAP_MS) return;
      lastSaveAt[kind] = Date.now();
      lastSent.current = seconds;
      saveVideoPosition({ kind, id }, seconds, leaving);
    },
    [kind, id],
  );

  useEffect(() => {
    const video = videoRef.current; // kept for the cleanup: the ref is already empty by then
    if (!video || link?.type !== "file") return;

    const timer = window.setInterval(() => playing.current && save(video), SAVE_EVERY_MS);
    const onHidden = () => document.visibilityState === "hidden" && save(video, true);
    const onPageHide = () => save(video, true);
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      save(video, true); // another item, another page, or a fresh link
    };
  }, [link, save]);

  function onLoadedMetadata() {
    const video = videoRef.current;
    const seek = seekTo.current;
    if (!video || !seek) return;
    seekTo.current = null;
    if (!(seek.time < video.duration - 5)) return; // at the very end: start from the beginning
    video.currentTime = seek.time;
    if (seek.play) void video.play().catch(() => {});
    else setResumedFrom(seek.time);
  }

  /** A signed link runs out after 2 hours: get a fresh one and carry on from the same spot. */
  function onError() {
    const video = videoRef.current;
    if (!video || link?.type !== "file") return;
    if (Date.now() - relinkedAt.current < 30_000) {
      setError("The video stopped loading. Please check your internet connection and reload the page.");
      return;
    }
    relinkedAt.current = Date.now();
    const resumeAt = video.currentTime;
    const wasPlaying = playing.current;
    getVideoLink({ kind, id }).then((res) => {
      if (!res.ok || !res.data.url) return setError(res.ok ? "This video isn't available right now." : res.message);
      seekTo.current = { time: resumeAt, play: wasPlaying };
      setLink(res.data);
    });
  }

  async function complete(next: boolean) {
    setBusy(true);
    setCompleteError(null);
    const res = await completeVideo({ kind, id });
    if (!res.ok) {
      setCompleteError(res.message);
      setBusy(false);
      return;
    }
    setCompleted(true);
    if (next && nextHref) {
      router.push(nextHref); // stays busy until the next item opens
      return;
    }
    setBusy(false);
    router.refresh(); // the outline's ticks and the progress
  }

  const markLabel = kind === "recording" ? "Mark as watched" : "Mark as complete";

  if (error) {
    return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>;
  }
  if (!link) {
    return <div className="aspect-video w-full animate-pulse rounded-xl bg-slate-200" aria-label="Loading the video" />;
  }

  const embed = link.type === "external" && link.url ? embedUrl(link.url) : null;

  return (
    <div className="space-y-3">
      {link.type === "file" ? (
        <div className="relative overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            key={link.url}
            src={link.url ?? undefined}
            poster={poster ?? undefined}
            controls
            controlsList="nodownload"
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-black"
            onContextMenu={(e) => e.preventDefault()}
            onLoadedMetadata={onLoadedMetadata}
            onPlay={() => {
              playing.current = true;
              played.current = true;
              setEnded(false);
              setResumedFrom(null);
            }}
            onPause={(e) => {
              playing.current = false;
              save(e.currentTarget);
            }}
            onEnded={(e) => {
              playing.current = false;
              save(e.currentTarget);
              setEnded(true);
            }}
            onError={onError}
          />
          {ended && (
            <div className="absolute inset-0 grid place-items-center bg-black/70 p-4">
              <div className="text-center">
                <p className="font-semibold text-white">{isDone ? "Finished" : "You've reached the end"}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {!isDone && (
                    <Button size="sm" onClick={() => complete(true)} disabled={busy}>
                      {busy ? "Saving..." : nextHref ? `${markLabel} & next` : markLabel}
                    </Button>
                  )}
                  {isDone && nextHref && (
                    <LinkButton href={nextHref} size="sm">
                      Next
                    </LinkButton>
                  )}
                  <Button
                    size="sm"
                    variant="glass"
                    onClick={() => {
                      const video = videoRef.current;
                      if (!video) return;
                      video.currentTime = 0;
                      void video.play().catch(() => {});
                    }}
                  >
                    Watch again
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : embed ? (
        <iframe
          src={embed}
          title={link.name ?? "Video"}
          className="aspect-video w-full rounded-xl bg-black"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className="rounded-xl bg-soft p-6 text-center">
          <p className="text-sm text-muted">This video opens on another website.</p>
          <a href={link.url ?? "#"} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-brand hover:underline">
            Open the video
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {resumedFrom !== null && (
            <>
              Continuing from {clock(resumedFrom)} ·{" "}
              <button
                type="button"
                className="font-semibold text-brand hover:underline"
                onClick={() => {
                  if (videoRef.current) videoRef.current.currentTime = 0;
                  setResumedFrom(null);
                }}
              >
                Start over
              </button>
            </>
          )}
        </p>
        {isDone ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700">
            <CheckIcon className="size-4" strokeWidth={3} /> Completed
          </span>
        ) : (
          <Button size="sm" variant="outline" onClick={() => complete(false)} disabled={busy}>
            {busy ? "Saving..." : markLabel}
          </Button>
        )}
      </div>
      {completeError && (
        <p role="alert" className="text-sm text-red-700">
          {completeError}
        </p>
      )}
    </div>
  );
}

/** A YouTube / Vimeo / Google Drive link as its embeddable player, or null for any other site. */
function embedUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const youtube = (videoId: string | null | undefined) =>
    videoId && /^[\w-]{6,20}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : null;

  if (host === "youtu.be") return youtube(url.pathname.slice(1));
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") return youtube(url.searchParams.get("v"));
    const [, section, videoId] = url.pathname.split("/");
    return ["embed", "shorts", "live"].includes(section) ? youtube(videoId) : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const videoId = url.pathname.match(/(\d{5,})/)?.[1];
    return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
  }
  if (host === "drive.google.com") {
    const fileId = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1];
    return fileId ? `https://drive.google.com/file/d/${fileId}/preview` : null;
  }
  return null;
}
