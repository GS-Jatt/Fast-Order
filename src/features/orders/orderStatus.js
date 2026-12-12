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
