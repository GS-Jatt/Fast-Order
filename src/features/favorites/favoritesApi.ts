import toast from "react-hot-toast";
import { api } from "../../app/api";
import type { MenuItem } from "../menu/types";

/**
 * The cached favourites change at once so the heart responds on tap; this
 * undoes that `patch` if the server refuses.
 */
async function undoIfRefused(
  patch: { undo(): void },
  queryFulfilled: Promise<unknown>,
  failureMessage: string,
) {
  try {
    await queryFulfilled;
  } catch {
    patch.undo();
    toast.error(failureMessage);
  }
}

export const favoritesApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** The signed-in user's saved dishes that are still on the menu, newest first. */
    getFavorites: build.query<MenuItem[], void>({
      query: () => "/favorites",
      providesTags: ["Favorites"],
    }),
    addFavorite: build.mutation<void, MenuItem>({
      query: (item) => ({ url: `/favorites/${item.id}`, method: "PUT" }),
      async onQueryStarted(item, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          favoritesApi.util.updateQueryData("getFavorites", undefined, (draft) => {
            if (!draft.some((saved) => saved.id === item.id)) draft.unshift(item);
          }),
        );
        await undoIfRefused(patch, queryFulfilled, `Couldn't save ${item.name}. Try again.`);
      },
    }),
    removeFavorite: build.mutation<void, MenuItem>({
      query: (item) => ({ url: `/favorites/${item.id}`, method: "DELETE" }),
      async onQueryStarted(item, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          favoritesApi.util.updateQueryData("getFavorites", undefined, (draft) =>
            draft.filter((saved) => saved.id !== item.id),
          ),
        );
        await undoIfRefused(patch, queryFulfilled, `Couldn't remove ${item.name}. Try again.`);
      },
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
} = favoritesApi;
