import type { OrderStatus } from "./types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Placed",
  accepted: "Accepted",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** A step on the way to the door; every status except `cancelled`. */
export type OrderStep = Exclude<OrderStatus, "cancelled">;

/** The path an order takes, in order. `cancelled` can happen at any step and is not on it. */
export const ORDER_STEPS: readonly OrderStep[] = [
  "placed",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && Object.hasOwn(ORDER_STATUS_LABELS, value);
}

export function statusLabel(status: OrderStatus): string {
  // API data is not checked at runtime; an unknown status shows as sent.
  return ORDER_STATUS_LABELS[status] ?? status;
}

function stepIndex(status: OrderStatus): number {
  return status === "cancelled" ? -1 : ORDER_STEPS.indexOf(status);
}

/** The step after `status`, or null once delivered or cancelled. The server enforces the same rule. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = stepIndex(status);
  return index >= 0 ? (ORDER_STEPS[index + 1] ?? null) : null;
}

/** Staff can cancel an order until it leaves the kitchen. Mirrors the server. */
export function canCancel(status: OrderStatus): boolean {
  const index = stepIndex(status);
  return index >= 0 && index < ORDER_STEPS.indexOf("out_for_delivery");
}
