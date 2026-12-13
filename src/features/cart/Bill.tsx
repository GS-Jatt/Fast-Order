import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { LuScrollText, LuTriangleAlert } from "react-icons/lu";
import { useAppSelector } from "../../app/hooks";
import { Button } from "../../ui/Button";
import { Receipt } from "../../ui/Receipt";
import { ReceiptHead, ReceiptNote, ReceiptTotal } from "../../ui/ReceiptParts";
import { formatPaise } from "../../utils/money";
import { selectToken } from "../auth/authSlice";
import { QuantityStepper } from "../menu/QuantityStepper";
import { useCart } from "./useCart";

const Lines = styled.ul`
  list-style: none;
  container-type: inline-size;
`;

const Line = styled.li`
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) auto;
  grid-template-areas:
    "photo name total"
    "photo step step";
  align-items: center;
  gap: var(--space-2) var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px dashed var(--color-line);

  & img {
    grid-area: photo;
    align-self: start;
    width: 3rem;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius-sm);
  }
  & .name {
    grid-area: name;
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 650;
    line-height: 1.3;
  }
  & .name small {
    display: block;
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
    font-weight: 400;
  }
  & .total {
    grid-area: total;
    align-self: start;
    font-weight: 700;
  }
  & .step {
    grid-area: step;
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  /* The bill is 15rem wide on a 320px phone; narrower than 12rem means large
     text, where the name gets its own row instead of a sliver beside the photo. */
  @container (max-width: 12rem) {
    grid-template-columns: 3rem minmax(0, 1fr);
    grid-template-areas:
      "photo total"
      "name name"
      "step step";

    & .total {
      justify-self: end;
    }
  }
`;

const NameLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const SoldOut = styled.p`
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-danger);
  font-size: var(--text-sm);
  font-weight: 600;
`;

const Actions = styled.div`
  display: grid;
  gap: var(--space-2);
  margin-top: var(--space-4);
`;

const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  padding: var(--space-5) 0 var(--space-2);
  text-align: center;
  color: var(--color-ink-muted);

  & svg {
    color: var(--color-brand);
  }
  & strong {
    color: var(--color-ink);
    font-size: var(--text-lg);
  }
`;

function itemsLabel(count: number) {
  return `${count} ${count === 1 ? "item" : "items"}`;
}

/**
 * The running bill: one line per dish with a stepper, the server's total,
 * and the order action. `readOnly` drops the steppers and actions (checkout).
 */
interface BillProps {
  readOnly?: boolean;
  /** 1 when the bill is the page (cart), 2 beside other content. */
  headingLevel?: 1 | 2;
}

export function Bill({ readOnly = false, headingLevel = 2 }: BillProps) {
  const token = useAppSelector(selectToken);
  const { cart, itemCount, clear } = useCart();
  const navigate = useNavigate();
  const Heading = `h${headingLevel}` as const;
  const hasSoldOut = cart.items.some((line) => line.soldOut);

  if (!itemCount) {
    return (
      <Receipt label="Your bill">
        <ReceiptHead>
          <Heading>Your bill</Heading>
        </ReceiptHead>
        <Empty>
          <LuScrollText size={32} aria-hidden />
          <strong>Nothing here yet</strong>
          {token
            ? "Add a dish from the menu and it shows up here."
            : "Sign in, then add dishes to start an order."}
        </Empty>
      </Receipt>
    );
  }

  return (
    <Receipt label="Your bill">
      <ReceiptHead>
        <Heading>Your bill</Heading>
        <span>{itemsLabel(itemCount)}</span>
      </ReceiptHead>
      <Lines>
        {cart.items.map((line) => (
          <Line key={line.menuItemId}>
            <img
              src={line.imageUrl}
              alt=""
              width="48"
              height="48"
              loading="lazy"
            />
            <div className="name">
              <NameLink to={`/menu/${line.menuItemId}`}>{line.name}</NameLink>
              <small>
                {readOnly ? `${line.quantity} × ` : ""}
                {formatPaise(line.unitPricePaise)} each
              </small>
            </div>
            <span className="total">{formatPaise(line.lineTotalPaise)}</span>
            {(!readOnly || line.soldOut) && (
              <div className="step">
                {!readOnly && (
                  <QuantityStepper
                    quiet
                    item={{
                      id: line.menuItemId,
                      name: line.name,
                      soldOut: line.soldOut,
                    }}
                  />
                )}
                {line.soldOut && (
                  <SoldOut>
                    <LuTriangleAlert size={16} aria-hidden /> Sold out
                  </SoldOut>
                )}
              </div>
            )}
          </Line>
        ))}
      </Lines>
      <ReceiptTotal>
        <span>Total</span>
        <strong>{formatPaise(cart.totalPaise)}</strong>
      </ReceiptTotal>
      <ReceiptNote>Pay in cash when your order arrives.</ReceiptNote>
      {!readOnly && (
        <Actions>
          {hasSoldOut && (
            <SoldOut role="status">
              Remove sold-out dishes to place your order.
            </SoldOut>
          )}
          <Button
            type="button"
            $size="lg"
            $block
            disabled={hasSoldOut}
            onClick={() => navigate("/checkout")}
          >
            Checkout · {formatPaise(cart.totalPaise)}
          </Button>
          <Button type="button" $variant="quiet" $size="sm" onClick={clear}>
            Clear bill
          </Button>
        </Actions>
      )}
    </Receipt>
  );
}
