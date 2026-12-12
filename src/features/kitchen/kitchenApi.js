import { api } from "../../app/api";

const kitchenApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Orders still in progress plus those finished in the last day, newest first. */
    getKitchenOrders: build.query({
      query: () => "/admin/orders",
      providesTags: ["Kitchen"],
    }),
    /**
     * Moves an order to `status`; the board updates in place. A 409 means
     * someone else moved it first, so the board reloads instead.
     */
    updateOrderStatus: build.mutation({
      query: ({ id, status }) => ({
        url: `/admin/orders/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, error, { id }) =>
        error?.status === 409 ? ["Kitchen"] : [{ type: "Orders", id }],
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            kitchenApi.util.updateQueryData(
              "getKitchenOrders",
              undefined,
              (orders) => {
                const index = orders.findIndex((order) => order.id === data.id);
                if (index >= 0) orders[index] = data;
              },
            ),
          );
        } catch {
          // The order card shows the error.
        }
      },
    }),
  }),
});

export const { useGetKitchenOrdersQuery, useUpdateOrderStatusMutation } =
  kitchenApi;
