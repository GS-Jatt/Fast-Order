import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectToken } from "../features/auth/authSlice";
import { API_URL } from "./api";

/** Every event the API streams; callers ignore the ones they don't need. */
const EVENT_NAMES = ["order_placed", "status_changed"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Waits before reopening a stream the browser gave up on; doubles per try. */
const FIRST_REOPEN_MS = 1000;
const MAX_REOPEN_MS = 30_000;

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
 * A stream the browser gave up on is opened again after 1 s, then 2 s, 4 s
 * and so on up to 30 s. The stream closes on unmount, on sign-out, and when
 * `path` becomes null.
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
    let source: EventSource;
    let reopen: ReturnType<typeof setTimeout> | undefined;
    let wait = FIRST_REOPEN_MS;

    function connect() {
      source = new EventSource(url);
      source.onopen = () => {
        wait = FIRST_REOPEN_MS;
        handlers.current.onResync();
      };
      for (const name of EVENT_NAMES) {
        source.addEventListener(name, (message: MessageEvent<string>) =>
          handlers.current.onEvent(name, JSON.parse(message.data)),
        );
      }
      source.addEventListener("resync", () => handlers.current.onResync());
      // The browser gives up for good when a reconnect is refused: a 401 for
      // an expired token, or a 502 while the API restarts. Refetch now (a 401
      // there signs out, which ends this effect), then try the stream again.
      source.onerror = () => {
        if (source.readyState !== EventSource.CLOSED) return;
        handlers.current.onResync();
        reopen = setTimeout(connect, wait);
        wait = Math.min(wait * 2, MAX_REOPEN_MS);
      };
    }

    connect();
    return () => {
      clearTimeout(reopen);
      source.close();
    };
  }, [path, token]);
}
