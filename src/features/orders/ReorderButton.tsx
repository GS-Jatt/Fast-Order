import type { ComponentProps } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { LuRepeat } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { useReorderMutation } from "./ordersApi";

/**
 * "Order again": puts a past order's dishes on the bill and opens it. Says
 * which dishes were left out, and stays put when none could be added.
 */
interface ReorderButtonProps {
  orderId: string;
  className?: string;
  $size?: ComponentProps<typeof Button>["$size"];
  /** Names the order when several buttons share the "Order again" label. */
  "aria-describedby"?: string;
}

export function ReorderButton({
  orderId,
  className,
  $size = "md",
  "aria-describedby": describedBy,
}: ReorderButtonProps) {
  const navigate = useNavigate();
  const [reorder, { isLoading }] = useReorderMutation();

  async function handleClick() {
    let result;
    try {
      result = await reorder(orderId).unwrap();
    } catch (err) {
      toast.error(apiErrorMessage(err));
      return;
    }
    const unavailable = result.skipped.join(", ");
    if (result.added === 0) {
      toast.error(`None of these dishes are available now: ${unavailable}`);
      return;
    }
    toast.success(
      result.skipped.length
        ? `Added to your bill. Not available now: ${unavailable}`
        : "Added to your bill",
    );
    navigate("/cart");
  }

  return (
    <Button
      type="button"
      className={className}
      aria-describedby={describedBy}
      $variant="ghost"
      $size={$size}
      disabled={isLoading}
      onClick={handleClick}
    >
      <LuRepeat size={18} aria-hidden /> Order again
    </Button>
  );
}
