import styled, { css } from "styled-components";
import { LuMinus, LuPlus } from "react-icons/lu";
import { Button } from "../../ui/Button";
import { MAX_QUANTITY, useCart } from "../cart/useCart";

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

const Pill = styled.div`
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
`;

/**
 * Add button that turns into − n + once the item is on the bill.
 * Going below 1 removes the line. Sold-out items cannot be added.
 */
export function QuantityStepper({ item, size = "md", addLabel = "Add" }) {
  const { quantityOf, setQuantity } = useCart();
  const quantity = quantityOf(item.id);

  if (quantity === 0) {
    return (
      <Button
        type="button"
        $size={size}
        disabled={item.soldOut}
        onClick={() => setQuantity(item.id, 1)}
        aria-label={item.soldOut ? `${item.name} is sold out` : `${addLabel} ${item.name}`}
      >
        {item.soldOut ? (
          "Sold out"
        ) : (
          <>
            <LuPlus size={18} aria-hidden /> {addLabel}
          </>
        )}
      </Button>
    );
  }

  return (
    <Pill $size={size} role="group" aria-label={`${item.name} quantity`}>
      <button
        type="button"
        aria-label={quantity === 1 ? `Remove ${item.name}` : `One less ${item.name}`}
        onClick={() => setQuantity(item.id, quantity - 1)}
      >
        <LuMinus size={18} aria-hidden />
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        type="button"
        aria-label={`One more ${item.name}`}
        disabled={quantity >= MAX_QUANTITY || item.soldOut}
        onClick={() => setQuantity(item.id, quantity + 1)}
      >
        <LuPlus size={18} aria-hidden />
      </button>
    </Pill>
  );
}
