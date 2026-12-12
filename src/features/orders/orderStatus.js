export const ORDER_STATUS_LABELS = {
  placed: "Placed",
  accepted: "Accepted",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** The path an order takes, in order. `cancelled` can happen at any step and is not on it. */
export const ORDER_STEPS = [
  "placed",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
];

export function statusLabel(status) {
  return ORDER_STATUS_LABELS[status] ?? status;
}

/** The step after `status`, or null once delivered or cancelled. The server enforces the same rule. */
export function nextStatus(status) {
  const index = ORDER_STEPS.indexOf(status);
  return index >= 0 && index < ORDER_STEPS.length - 1
    ? ORDER_STEPS[index + 1]
    : null;
}

/** Staff can cancel an order until it leaves the kitchen. Mirrors the server. */
export function canCancel(status) {
  const index = ORDER_STEPS.indexOf(status);
  return index >= 0 && index < ORDER_STEPS.indexOf("out_for_delivery");
}
