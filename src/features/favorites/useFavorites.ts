import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppSelector } from "../../app/hooks";
import { selectToken } from "../auth/authSlice";
import { loginPathFor } from "../auth/safeNextPath";
import type { MenuItem } from "../menu/types";
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
} from "./favoritesApi";

const NO_FAVORITES: MenuItem[] = [];

/** The signed-in user's favourites, and a toggle that sends signed-out visitors to log in. */
export function useFavorites() {
  const token = useAppSelector(selectToken);
  const { data: favorites = NO_FAVORITES, isLoading } = useGetFavoritesQuery(
    undefined,
    { skip: !token },
  );
  const [addFavorite] = useAddFavoriteMutation();
  const [removeFavorite] = useRemoveFavoriteMutation();
  const navigate = useNavigate();
  const location = useLocation();

  const ids = new Set(favorites.map((item) => item.id));

  function toggle(item: MenuItem) {
    if (!token) {
      toast("Log in to save favourites");
      navigate(loginPathFor(location));
      return;
    }
    if (ids.has(item.id)) removeFavorite(item);
    else addFavorite(item);
  }

  return { ids, isLoading, isSignedIn: Boolean(token), toggle };
}
