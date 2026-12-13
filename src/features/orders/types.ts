import type { Cart } from "../cart/types";

/** `OrderStatus` in the API's `orders/model.rs`, snake_case on the wire. */
export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

/** A row of `GET /orders`, as `OrderSummaryDto`. */
export interface OrderSummary {
  id: string;
  status: OrderStatus;
  totalPaise: number;
  itemCount: number;
  /** ISO 8601 timestamp. */
  createdAt: string;
}

/** One line of a placed order, priced when it was placed (`OrderItemDto`). */
export interface OrderItem {
  menuItemId: number;
  name: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

/** One order with its delivery details and lines, as `OrderDto`. */
export interface Order {
  id: string;
  status: OrderStatus;
  totalPaise: number;
  /** ISO 8601 timestamp. */
  createdAt: string;
  deliveryName: string;
  phone: string;
  address: string;
  /** Empty when the customer left no note. */
  note: string;
  items: OrderItem[];
}

/** The body of `POST /orders` (`PlaceOrderRequest`). */
export interface PlaceOrderRequest {
  deliveryName: string;
  phone: string;
  address: string;
  note?: string;
}

/** `POST /orders/:id/reorder` (`ReorderDto`): the saved bill and what was left out. */
export interface ReorderResult {
  cart: Cart;
  /** How many of the order's lines reached the bill. */
  added: number;
  /** Names of dishes that are sold out or gone. */
  skipped: string[];
}

/** `order_placed` and `status_changed` stream events (`OrderEvent` in the API's `shared/events.rs`). */
export interface OrderEvent {
  orderId: string;
  status: OrderStatus;
  deliveryName: string;
  /** ISO 8601 time of the change. */
  at: string;
}
