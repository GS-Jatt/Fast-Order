import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { LuScrollText, LuAlertTriangle } from "react-icons/lu";
import { Button } from "../../ui/Button";
import { formatPaise } from "../../utils/money";
import { selectToken } from "../auth/authSlice";
import { QuantityStepper } from "../menu/QuantityStepper";
import { useCart } from "./useCart";

/* The shadow sits on a wrapper: a mask on the paper itself would cut it off. */
const Shadow = styled.div`
  filter: var(--shadow-paper);
`;

/* A paper bill: perforated bottom edge, dashed rules, tabular numbers. */
const Paper = styled.section`
  --perforation: 10px;
  padding: var(--space-5) var(--space-5)
    calc(var(--space-5) + var(--perforation));
  background: var(--color-surface);
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  mask:
    radial-gradient(circle at 50% 100%, transparent 5px, #000 5.5px) bottom /
      14px var(--perforation) repeat-x,
    linear-gradient(#000, #000) top / 100% calc(100% - var(--perforation) + 1px)
      no-repeat;
  font-variant-numeric: tabular-nums;
`;

const Head = styled.header`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px dashed var(--color-line-strong);

  & h2 {
    font-size: var(--text-xl);
    font-weight: 800;
  }
  & span {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
`;

const Lines = styled.ul`
  list-style: none;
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

const Total = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: var(--space-4) 0 var(--space-1);

  & span {
    font-weight: 650;
  }
  & strong {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
`;

const Note = styled.p`
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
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

function itemsLabel(count) {
  return `${count} ${count === 1 ? "item" : "items"}`;
}

/**
 * The running bill: one line per dish with a stepper, the server's total,
 * and the order action. `readOnly` drops the steppers and actions (checkout).
 */
export function Bill({ readOnly = false, headingLevel = 2 }) {
  const token = useSelector(selectToken);
  const { cart, itemCount, clear } = useCart();
  const navigate = useNavigate();
  const Heading = `h${headingLevel}`;
  const hasSoldOut = cart.items.some((line) => line.soldOut);

  if (!itemCount) {
    return (
      <Shadow>
        <Paper aria-label="Your bill">
          <Head>
            <Heading>Your bill</Heading>
          </Head>
          <Empty>
            <LuScrollText size={32} aria-hidden />
            <strong>Nothing here yet</strong>
            {token
              ? "Add a dish from the menu and it shows up here."
              : "Sign in, then add dishes to start an order."}
          </Empty>
        </Paper>
      </Shadow>
    );
  }

  return (
    <Shadow>
      <Paper aria-label="Your bill">
        <Head>
          <Heading>Your bill</Heading>
          <span>{itemsLabel(itemCount)}</span>
        </Head>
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
                      <LuAlertTriangle size={16} aria-hidden /> Sold out
                    </SoldOut>
                  )}
                </div>
              )}
            </Line>
          ))}
        </Lines>
        <Total>
          <span>Total</span>
          <strong>{formatPaise(cart.totalPaise)}</strong>
        </Total>
        <Note>Pay in cash when your order arrives.</Note>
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
      </Paper>
    </Shadow>
  );
}
