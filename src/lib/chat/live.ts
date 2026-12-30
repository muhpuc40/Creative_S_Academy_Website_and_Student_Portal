"use client";

import type Pusher from "pusher-js";
import { chatApi } from "./client";
import type { LiveConfig } from "@/types/chat";

type Answer = { auth: string; channel_data?: string };
type Done = (error: Error | null, answer: Answer | null) => void;

/** Signs in to all channels asked for at about the same moment with one request (POST chat/live-auth). */
function signIn() {
  let waiting: { socketId: string; channelName: string; done: Done }[] = [];

  const send = async () => {
    const asked = waiting;
    waiting = [];
    try {
      const { data } = await chatApi<{ data: Record<string, Answer | null> }>("POST", "/live-auth", {
        socket_id: asked[0].socketId,
        channels: asked.map((a) => a.channelName),
      });
      for (const a of asked) {
        const answer = data[a.channelName];
        a.done(answer ? null : new Error("Not allowed"), answer ?? null);
      }
    } catch (error) {
      asked.forEach((a) => a.done(error as Error, null));
    }
  };

  return ({ socketId, channelName }: { socketId: string; channelName: string }, done: Done) => {
    if (!waiting.length) setTimeout(send, 20);
    waiting.push({ socketId, channelName, done });
  };
}

/** Connects to Laravel Reverb. The library is loaded only here, so only the chat page downloads it. */
export async function connectLive(live: LiveConfig): Promise<Pusher> {
  const { default: PusherClient } = await import("pusher-js");
  // on a phone "localhost" would be the phone itself: use the address the page came from
  const host = ["localhost", "127.0.0.1"].includes(live.host) ? window.location.hostname : live.host;

  return new PusherClient(live.key, {
    cluster: "", // needed by the library, not used with an own server
    wsHost: host,
    wsPort: live.port,
    wssPort: live.port,
    forceTLS: live.scheme === "https",
    enabledTransports: ["ws", "wss"],
    disableStats: true,
    channelAuthorization: { transport: "ajax", endpoint: "", customHandler: signIn() },
  });
}
