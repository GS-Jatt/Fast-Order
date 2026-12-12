import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { api } from "../../app/api";
import { useEventStream } from "../../app/useEventStream";

/** Keeps the kitchen board live and announces each new order. */
export function useKitchenEvents() {
  const dispatch = useDispatch();

  useEventStream("/admin/events", {
    onEvent(name, event) {
      dispatch(api.util.invalidateTags(["Kitchen"]));
      if (name === "order_placed") {
        toast(`New order from ${event.deliveryName}`);
      }
    },
    onResync() {
      dispatch(api.util.invalidateTags(["Kitchen"]));
    },
  });
}
