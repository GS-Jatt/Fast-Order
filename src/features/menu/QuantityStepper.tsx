import { useEffect, useRef } from "react";
import styled, { css, keyframes } from "styled-components";
import { LuLoaderCircle, LuMinus, LuPlus } from "react-icons/lu";
import { Button } from "../../ui/Button";
import { MAX_QUANTITY, useCart } from "../cart/useCart";
import type { MenuItem } from "./types";

const spin = keyframes`
  to {
    transform: rotate(1turn);
  }
`;

/* Turns while the dish is on its way to the bill; still under reduced motion,
   where the icon swap alone carries the state. */
const Spinner = styled(LuLoaderCircle)`
  animation: ${spin} 0.8s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const AddButton = styled(Button)`
  /* Stays solid: dimming it over the photo would read as sold out. */
  &[aria-busy="true"] {
    cursor: progress;
  }
`;

const big = css`
  min-height: 52px;
  & button {
    width: 52px;
  }
  & output {
    min-width: 2.5rem;
    font-size: var(--text-lg);
  }
`;

/* For bill lines, where the red pill would compete with the checkout button. */
const quiet = css`
  min-height: 44px;
  background: var(--color-surface-sunk);
  color: var(--color-ink);
  box-shadow: none;

  & button {
    width: 44px;
  }
  & button:hover:not(:disabled) {
    background: var(--color-line);
  }
`;

const Pill = styled.div<{ $size: StepperSize; $quiet: boolean }>`
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: var(--radius-pill);
  background: var(--color-brand);
  color: var(--color-on-brand);
  box-shadow: var(--shadow-1);

  & button {
    display: grid;
    place-items: center;
    width: 44px;
    align-self: stretch;
    border: 0;
    border-radius: var(--radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
    transition: background-color var(--dur-fast) var(--ease-out);
  }
  & button:hover:not(:disabled) {
    background: var(--color-brand-hover);
  }
  & button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  & button:focus-visible {
    outline-color: var(--color-ink);
  }
  & output {
    min-width: 1.75rem;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  ${(p) => p.$size === "lg" && big}
  ${(p) => p.$quiet && quiet}
`;

type StepperSize = "md" | "lg";

interface QuantityStepperProps {
  /** The dish, or the parts of it a bill line knows. */
  item: Pick<MenuItem, "id" | "name" | "soldOut">;
  size?: StepperSize;
  addLabel?: string;
  quiet?: boolean;
}

/**
 * Add button that turns into − n + once the item is on the bill.
 * Going below 1 removes the line. Sold-out items cannot be added.
 */
export function QuantityStepper({
  item,
  size = "md",
  addLabel = "Add",
  quiet = false,
}: QuantityStepperProps) {
  const { quantityOf, setQuantity, isAdding } = useCart();
  const quantity = quantityOf(item.id);
  const adding = isAdding(item.id);
  const onBill = quantity > 0;
  const addRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  // Set when this stepper's own Add or Remove starts the swap. The pressed
  // button unmounts, so focus would fall to the page; hand it to the
  // replacement instead, but never on a swap the user did not cause here.
  const handOffFocus = useRef(false);

  useEffect(() => {
    if (!handOffFocus.current) return;
    handOffFocus.current = false;
    (onBill ? moreRef : addRef).current?.focus();
  }, [onBill]);

  function change(next: number) {
    handOffFocus.current = (quantity === 0) !== (next === 0);
    setQuantity(item.id, next);
  }

  if (!onBill) {
    // aria-disabled, not disabled, while adding: a disabled button can drop
    // focus, and the hand-off to One more needs it to stay here.
    return (
      <AddButton
        ref={addRef}
        type="button"
        $size={size}
        disabled={item.soldOut}
        aria-busy={adding || undefined}
        aria-disabled={adding || undefined}
        onClick={() => {
          if (!adding) change(1);
        }}
        aria-label={
          item.soldOut
            ? `${item.name} is sold out`
            : adding
              ? `Adding ${item.name}`
              : `${addLabel} ${item.name}`
        }
      >
        {item.soldOut ? (
          "Sold out"
        ) : (
          <>
            {adding ? (
              <Spinner size={18} aria-hidden />
            ) : (
              <LuPlus size={18} aria-hidden />
            )}{" "}
            {addLabel}
          </>
        )}
      </AddButton>
    );
  }

  return (
    <Pill
      $size={size}
      $quiet={quiet}
      role="group"
      aria-label={`${item.name} quantity`}
    >
      <button
        type="button"
        aria-label={
          quantity === 1 ? `Remove ${item.name}` : `One less ${item.name}`
        }
        onClick={() => change(quantity - 1)}
      >
        <LuMinus size={18} aria-hidden />
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        ref={moreRef}
        type="button"
        aria-label={`One more ${item.name}`}
        disabled={quantity >= MAX_QUANTITY || item.soldOut}
        onClick={() => change(quantity + 1)}
      >
        <LuPlus size={18} aria-hidden />
      </button>
    </Pill>
  );
}
