"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_VOICE_SECONDS, sendVoice, showError, tellTyping } from "@/lib/chat/store";

/** Records a voice message with the browser's microphone. `seconds` is null while nothing is recorded. */
export function useVoiceRecorder(groupId: number | null) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const keep = useRef(false);
  const gone = useRef(false);

  const stop = (send: boolean) => {
    keep.current = send;
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  // another group or page: nothing is sent, and the microphone goes off
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      keep.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const start = async () => {
    if (!groupId || recorder.current) return;
    showError("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return showError("The microphone works only on HTTPS or localhost.");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return showError((e as Error).name === "NotAllowedError" ? "Allow the microphone in your browser to record a voice message." : "No microphone was found.");
    }
    if (gone.current) return stream.getTracks().forEach((track) => track.stop());

    // mp4 (AAC) plays everywhere, also on iPhones; webm where the browser can't record that
    const type = ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : {});
    const parts: Blob[] = [];
    const began = Date.now();
    const length = () => Math.min(MAX_VOICE_SECONDS, Math.round((Date.now() - began) / 1000));
    const timer = setInterval(() => {
      setSeconds(length());
      tellTyping("voice");
      if (length() >= MAX_VOICE_SECONDS) stop(true);
    }, 250);

    rec.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    rec.onstop = () => {
      const lasted = length();
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      recorder.current = null;
      setSeconds(null);
      if (!keep.current || !parts.length) return;
      const mime = rec.mimeType.split(";")[0];
      const ext = mime === "audio/mp4" ? "m4a" : mime === "audio/ogg" ? "ogg" : "webm";
      void sendVoice(groupId, new File(parts, `voice-message.${ext}`, { type: rec.mimeType }), lasted);
    };
    keep.current = false;
    recorder.current = rec;
    setSeconds(0);
    rec.start(1000);
  };

  return { seconds, start, stop };
}
