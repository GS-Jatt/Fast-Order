import { api } from "../../app/api";
import { cartApi } from "../cart/cartApi";
import type { Cart } from "../cart/types";
import type { Order, OrderSummary, PlaceOrderRequest, ReorderResult } from "./types";

const EMPTY_CART: Cart = { items: [], totalPaise: 0 };

const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    getOrders: build.query<OrderSummary[], void>({
      query: () => "/orders",
      providesTags: ["Orders"],
    }),
    getOrder: build.query<Order, string>({
      query: (id) => `/orders/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Orders", id }],
    }),
    /** Places the signed-in user's server cart; the server empties it. */
    placeOrder: build.mutation<Order, PlaceOrderRequest>({
      query: (delivery) => ({ url: "/orders", method: "POST", body: delivery }),
      invalidatesTags: ["Orders"],
      async onQueryStarted(_delivery, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(cartApi.util.upsertQueryData("getCart", undefined, EMPTY_CART));
        } catch {
          // The checkout form shows the error.
        }
      },
    }),
    /**
     * Adds a past order's dishes to the bill. Returns `{ cart, added, skipped }`;
     * the saved bill replaces the cached one.
     */
    reorder: build.mutation<ReorderResult, string>({
      query: (id) => ({
        url: `/orders/${encodeURIComponent(id)}/reorder`,
        method: "POST",
      }),
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(cartApi.util.upsertQueryData("getCart", undefined, data.cart));
        } catch {
          // The reorder button shows the error.
        }
      },
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  usePlaceOrderMutation,
  useReorderMutation,
} = ordersApi;
export { ordersApi };
