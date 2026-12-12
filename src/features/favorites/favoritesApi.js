import toast from "react-hot-toast";
import { api } from "../../app/api";

/**
 * Applies `edit` to the cached favourites at once and undoes it if the server
 * refuses, so the heart responds on tap.
 */
async function optimistic(dispatch, queryFulfilled, edit, failureMessage) {
  const patch = dispatch(
    favoritesApi.util.updateQueryData("getFavorites", undefined, edit),
  );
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
    getFavorites: build.query({
      query: () => "/favorites",
      providesTags: ["Favorites"],
    }),
    addFavorite: build.mutation({
      query: (item) => ({ url: `/favorites/${item.id}`, method: "PUT" }),
      onQueryStarted(item, { dispatch, queryFulfilled }) {
        return optimistic(
          dispatch,
          queryFulfilled,
          (draft) => {
            if (!draft.some((saved) => saved.id === item.id)) draft.unshift(item);
          },
          `Couldn't save ${item.name}. Try again.`,
        );
      },
    }),
    removeFavorite: build.mutation({
      query: (item) => ({ url: `/favorites/${item.id}`, method: "DELETE" }),
      onQueryStarted(item, { dispatch, queryFulfilled }) {
        return optimistic(
          dispatch,
          queryFulfilled,
          (draft) => draft.filter((saved) => saved.id !== item.id),
          `Couldn't remove ${item.name}. Try again.`,
        );
      },
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
} = favoritesApi;
