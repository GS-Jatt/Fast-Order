import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppSelector } from "../../app/hooks";
import { selectToken } from "../auth/authSlice";
import { loginPathFor } from "../auth/safeNextPath";
import { useGetCartQuery, useUpdateCartMutation } from "./cartApi";
import type { Cart } from "./types";

export const MAX_QUANTITY = 20;
const EMPTY_CART: Cart = { items: [], totalPaise: 0 };

/** The signed-in user's server cart plus helpers that send the whole new cart. */
export function useCart() {
  const token = useAppSelector(selectToken);
  const { data: cart = EMPTY_CART, isLoading } = useGetCartQuery(undefined, {
    skip: !token,
  });
  const [updateCart] = useUpdateCartMutation();
  const navigate = useNavigate();
  const location = useLocation();

  const itemCount = cart.items.reduce((sum, line) => sum + line.quantity, 0);

  function quantityOf(menuItemId: number) {
    return cart.items.find((l) => l.menuItemId === menuItemId)?.quantity ?? 0;
  }

  /** Sets one item's quantity; 0 removes it. Signed-out users go to login. */
  function setQuantity(menuItemId: number, quantity: number) {
    if (!token) {
      toast("Log in to start your order");
      navigate(loginPathFor(location));
      return;
    }
    const lines = cart.items.map(({ menuItemId: id, quantity: q }) => ({
      menuItemId: id,
      quantity: id === menuItemId ? quantity : q,
    }));
    if (!lines.some((l) => l.menuItemId === menuItemId)) {
      lines.push({ menuItemId, quantity });
    }
    updateCart(lines.filter((l) => l.quantity > 0));
  }

  function clear() {
    updateCart([]);
  }

  // isLoading: signed in but the first cart response has not arrived yet.
  return { cart, itemCount, isLoading, quantityOf, setQuantity, clear };
}
