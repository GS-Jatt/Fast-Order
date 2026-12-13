import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectToken } from "../features/auth/authSlice";
import { API_URL } from "./api";

/** Every event the API streams; callers ignore the ones they don't need. */
const EVENT_NAMES = ["order_placed", "status_changed"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export interface EventStreamHandlers {
  /** `data` is the event's JSON, unchecked; each caller narrows it. */
  onEvent(name: EventName, data: unknown): void;
  /** Refetch what the stream may have missed. */
  onResync(): void;
}

/**
 * Listens to the server-sent event stream at `path` (e.g. `/admin/events`)
 * while signed in. `onEvent(name, data)` runs for each event. `onResync()`
 * runs every time the stream opens (changes made while it was connecting are
 * not replayed), when the server says the stream fell behind, and when the
 * browser gives up reconnecting, so the caller can refetch what it missed.
 * The stream closes on unmount, on sign-out, and when `path` becomes null.
 */
export function useEventStream(
  path: string | null,
  { onEvent, onResync }: EventStreamHandlers,
) {
  const token = useSelector(selectToken);
  // The latest handlers, so a re-render doesn't reopen the stream.
  const handlers = useRef({ onEvent, onResync });
  useEffect(() => {
    handlers.current = { onEvent, onResync };
  });

  useEffect(() => {
    if (!token || !path) return;
    // EventSource can't send headers, so the token rides in the URL.
    const url = new URL(`${API_URL}${path}`);
    url.searchParams.set("token", token);
    const source = new EventSource(url);

    source.onopen = () => handlers.current.onResync();
    for (const name of EVENT_NAMES) {
      source.addEventListener(name, (message: MessageEvent<string>) =>
        handlers.current.onEvent(name, JSON.parse(message.data)),
      );
    }
    source.addEventListener("resync", () => handlers.current.onResync());
    // A refused reconnect (say, an expired token) closes the stream for good.
    // Refetching then hits the same 401, and the API layer signs out, so the
    // page never sits there looking live.
    source.onerror = () => {
      if (source.readyState === EventSource.CLOSED) handlers.current.onResync();
    };

    return () => source.close();
  }, [path, token]);
}
