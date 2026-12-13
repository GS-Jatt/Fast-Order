import { useRef, useState } from "react";
import { api } from "../../app/api";
import { useAppDispatch } from "../../app/hooks";
import { useEventStream } from "../../app/useEventStream";
import { ordersApi } from "./ordersApi";
import { isOrderStatus, statusLabel } from "./orderStatus";
import type { OrderEvent } from "./types";

/** True when a stream event's JSON has the shape of an `OrderEvent`. */
export function isOrderEvent(data: unknown): data is OrderEvent {
  return (
    typeof data === "object" &&
    data !== null &&
    "orderId" in data &&
    typeof data.orderId === "string" &&
    "status" in data &&
    isOrderStatus(data.status) &&
    "deliveryName" in data &&
    typeof data.deliveryName === "string" &&
    "at" in data &&
    typeof data.at === "string" &&
    !Number.isNaN(Date.parse(data.at))
  );
}

/**
 * Keeps an open order's status live while `orderId` is set. Returns a
 * sentence for a polite live region, e.g. "Order status: Preparing", once the
 * status changes.
 */
export function useOrderEvents(orderId: string | null) {
  const dispatch = useAppDispatch();
  const [announcement, setAnnouncement] = useState("");
  // When the newest applied change happened. Events can arrive late (after a
  // reconnect) or twice; one no newer than this would roll the status back.
  const lastApplied = useRef<{ orderId: string; at: number } | null>(null);

  useEventStream(
    orderId ? `/orders/${encodeURIComponent(orderId)}/events` : null,
    {
      onEvent(name, data) {
        if (name !== "status_changed" || !orderId || !isOrderEvent(data)) return;
        const at = Date.parse(data.at);
        const last = lastApplied.current;
        if (last?.orderId === orderId && at <= last.at) return;
        lastApplied.current = { orderId, at };

        dispatch(
          ordersApi.util.updateQueryData("getOrder", orderId, (order) => {
            order.status = data.status;
          }),
        );
        dispatch(api.util.invalidateTags(["Orders"]));
        setAnnouncement(`Order status: ${statusLabel(data.status)}`);
      },
      onResync() {
        dispatch(api.util.invalidateTags(["Orders"]));
      },
    },
  );

  return announcement;
}
