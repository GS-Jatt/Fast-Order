import type { OrderStatus } from "../orders/types";

/**
 * `PATCH /admin/orders/:id/status`: the order's id for the URL, and the body
 * (`StatusUpdate` in the API's `orders/model.rs`). The board itself is
 * `OrderDto`s, typed as `Order` in `orders/types.ts`.
 */
export interface StatusUpdate {
  id: string;
  status: OrderStatus;
}
