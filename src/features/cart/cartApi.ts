import toast from "react-hot-toast";
import { api, apiErrorMessage } from "../../app/api";
import type { Cart, CartEntry } from "./types";

const cartApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<Cart, void>({
      query: () => "/cart",
      providesTags: ["Cart"],
    }),
    /** Replaces the cart with `items` ([{ menuItemId, quantity }]). */
    updateCart: build.mutation<Cart, CartEntry[]>({
      query: (items) => ({ url: "/cart", method: "PUT", body: { items } }),
      async onQueryStarted(items, { dispatch, queryFulfilled }) {
        // Optimistic: apply quantity changes and removals now; new lines
        // appear when the server answers with their name and price.
        const patch = dispatch(
          cartApi.util.updateQueryData("getCart", undefined, (cart) => {
            const wanted = new Map(items.map((i) => [i.menuItemId, i.quantity]));
            cart.items = cart.items.filter((line) => wanted.has(line.menuItemId));
            for (const line of cart.items) {
              line.quantity = wanted.get(line.menuItemId) ?? line.quantity;
              line.lineTotalPaise = line.unitPricePaise * line.quantity;
            }
            cart.totalPaise = cart.items.reduce((sum, l) => sum + l.lineTotalPaise, 0);
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(cartApi.util.upsertQueryData("getCart", undefined, data));
        } catch (err) {
          patch.undo();
          toast.error(apiErrorMessage(errorOf(err)));
        }
      },
    }),
  }),
});

/** `queryFulfilled` rejects with `{ error }`; the API error is inside. */
function errorOf(rejection: unknown): unknown {
  return typeof rejection === "object" && rejection !== null && "error" in rejection
    ? rejection.error
    : undefined;
}

export const { useGetCartQuery, useUpdateCartMutation } = cartApi;
export { cartApi };
