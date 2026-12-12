import { ORDER_STEPS, nextStatus, statusLabel } from "../orders/orderStatus";

/** The button that moves an order on, named for the step it starts. Keyed by the current status. */
export const NEXT_ACTION_LABELS = {
  placed: "Accept",
  accepted: "Start cooking",
  preparing: "Send out",
  out_for_delivery: "Mark delivered",
};

/** The board's columns: every status that still needs the kitchen. */
export const BOARD_COLUMNS = ORDER_STEPS.filter((status) => nextStatus(status));

export function columnTitle(status) {
  return status === "placed" ? "New" : statusLabel(status);
}
