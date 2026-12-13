import { api } from "../../app/api";
import type { Order } from "../orders/types";
import type { StatusUpdate } from "./types";

const kitchenApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Orders still in progress plus those finished in the last day, newest first. */
    getKitchenOrders: build.query<Order[], void>({
      query: () => "/admin/orders",
      providesTags: ["Kitchen"],
    }),
    /**
     * Moves an order to `status`; the board updates in place. A 409 means
     * someone else moved it first, and a 404 that the order is gone, so the
     * board reloads instead and a stale card leaves it.
     */
    updateOrderStatus: build.mutation<Order, StatusUpdate>({
      query: ({ id, status }) => ({
        url: `/admin/orders/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, error, { id }) =>
        error?.status === 409 || error?.status === 404 ? ["Kitchen"] : [{ type: "Orders", id }],
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            kitchenApi.util.updateQueryData("getKitchenOrders", undefined, (orders) => {
              const index = orders.findIndex((order) => order.id === data.id);
              if (index >= 0) orders[index] = data;
            }),
          );
        } catch {
          // The order card shows the error.
        }
      },
    }),
  }),
});

/** True when an API call failed with 409: someone else changed the same thing first. */
export function isConflict(error: unknown): boolean {
  return typeof error === "object" && error !== null && "status" in error && error.status === 409;
}

export const { useGetKitchenOrdersQuery, useUpdateOrderStatusMutation } = kitchenApi;
export { kitchenApi };
