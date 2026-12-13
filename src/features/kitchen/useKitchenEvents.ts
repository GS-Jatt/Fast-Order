import toast from "react-hot-toast";
import { api } from "../../app/api";
import { useAppDispatch } from "../../app/hooks";
import { useEventStream } from "../../app/useEventStream";
import { isOrderEvent } from "../orders/useOrderEvents";

/** Keeps the kitchen board live and announces each new order. */
export function useKitchenEvents() {
  const dispatch = useAppDispatch();

  useEventStream("/admin/events", {
    onEvent(name, data) {
      dispatch(api.util.invalidateTags(["Kitchen"]));
      if (name === "order_placed" && isOrderEvent(data)) {
        toast(`New order from ${data.deliveryName}`);
      }
    },
    onResync() {
      dispatch(api.util.invalidateTags(["Kitchen"]));
    },
  });
}
