import { ORDER_STEPS, nextStatus, statusLabel } from "../orders/orderStatus";
import type { OrderStatus } from "../orders/types";

/** A status the kitchen still has to act on: every one with a next step. */
export type BoardStatus = Exclude<OrderStatus, "delivered" | "cancelled">;

export function isBoardStatus(status: OrderStatus): status is BoardStatus {
  return nextStatus(status) !== null;
}

/** The button that moves an order on, named for the step it starts. Keyed by the current status. */
export const NEXT_ACTION_LABELS: Record<BoardStatus, string> = {
  placed: "Accept",
  accepted: "Start cooking",
  preparing: "Send out",
  out_for_delivery: "Mark delivered",
};

/** The board's columns: every status that still needs the kitchen. */
export const BOARD_COLUMNS: readonly BoardStatus[] = ORDER_STEPS.filter(isBoardStatus);

export function columnTitle(status: BoardStatus): string {
  return status === "placed" ? "New" : statusLabel(status);
}
