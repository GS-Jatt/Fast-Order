import type { MenuItem } from "../features/menu/types";
import type { Cart, CartLine } from "../features/cart/types";
import type { Order, OrderSummary } from "../features/orders/types";

export const ORDER_ID = "8f6a1c2e-1111-4000-8000-000000000001";
export const OTHER_ORDER_ID = "3b9d07aa-2222-4000-8000-000000000002";

export function anOrder(change: Partial<Order> = {}): Order {
  return {
    id: ORDER_ID,
    status: "placed",
    totalPaise: 49800,
    createdAt: "2026-12-03T14:12:00Z",
    deliveryName: "Asha Rao",
    phone: "+91 98765 43210",
    address: "12 MG Road, Bengaluru",
    note: "",
    items: [{ menuItemId: 7, name: "Margherita", unitPricePaise: 24900, quantity: 2, lineTotalPaise: 49800 }],
    ...change,
  };
}

export function anOrderSummary(change: Partial<OrderSummary> = {}): OrderSummary {
  return {
    id: ORDER_ID,
    status: "delivered",
    totalPaise: 49800,
    itemCount: 2,
    createdAt: "2026-12-03T14:12:00Z",
    ...change,
  };
}

export function aCartLine(change: Partial<CartLine> = {}): CartLine {
  return {
    menuItemId: 7,
    name: "Margherita",
    imageUrl: "https://images.unsplash.com/margherita.jpg",
    unitPricePaise: 24900,
    quantity: 1,
    lineTotalPaise: 24900,
    soldOut: false,
    ...change,
  };
}

export function aCart(items: CartLine[], totalPaise: number): Cart {
  return { items, totalPaise };
}

export function aMenuItem(change: Partial<MenuItem> = {}): MenuItem {
  return {
    id: 7,
    categoryId: 1,
    name: "Margherita",
    description: "Tomato, mozzarella and basil.",
    pricePaise: 24900,
    imageUrl: "https://images.unsplash.com/margherita.jpg",
    ingredients: ["tomato", "mozzarella", "basil"],
    isVeg: true,
    soldOut: false,
    ...change,
  };
}
