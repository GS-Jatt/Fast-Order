import { useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../../app/api";
import { useEventStream } from "../../app/useEventStream";
import { ordersApi } from "./ordersApi";
import { statusLabel } from "./orderStatus";

/**
 * Keeps an open order's status live. Returns a sentence for a polite live
 * region, e.g. "Order status: Preparing", once the status changes.
 */
export function useOrderEvents(orderId) {
  const dispatch = useDispatch();
  const [announcement, setAnnouncement] = useState("");

  useEventStream(
    orderId ? `/orders/${encodeURIComponent(orderId)}/events` : null,
    {
      onEvent(name, event) {
        if (name !== "status_changed") return;
        dispatch(
          ordersApi.util.updateQueryData("getOrder", orderId, (order) => {
            order.status = event.status;
          }),
        );
        dispatch(api.util.invalidateTags(["Orders"]));
        setAnnouncement(`Order status: ${statusLabel(event.status)}`);
      },
      onResync() {
        dispatch(api.util.invalidateTags(["Orders"]));
      },
    },
  );

  return announcement;
}
