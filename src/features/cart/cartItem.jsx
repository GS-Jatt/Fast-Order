import styled from "styled-components";
import { Button } from "../../ui/Button";
import { MAX_QUANTITY, useCart } from "./useCart";
import { formatPaise } from "../../utils/money";

const CartIte = styled.li`
  list-style: none;
  display: flex;
  padding: 10px 0;
  justify-content: space-between;
  align-items: center;
  h3 {
    font-weight: 400;
  }
  @media (max-width: 523px) {
    flex-direction: column;
    align-items: start;
    & h3 {
      font-size: 14px;
    }
  }
`;

const Section = styled.section`
  display: flex;
  justify-content: space-between;
  gap: 22px;
  @media (max-width: 523px) {
    width: 100%;
  }
  & div {
    gap: 8px;

    display: flex;
  }
  & span {
    font-size: 14px;
    font-weight: 600;
    margin: auto 0;
  }
`;

export default function CartItem({ item }) {
  const { setQuantity } = useCart();
  const id = item.menuItemId;

  return (
    <CartIte>
      <h3>
        {item.quantity} X {item.name}
        {item.soldOut && <strong> (sold out)</strong>}
      </h3>

      <Section>
        <span>{formatPaise(item.lineTotalPaise)}</span>
        <div>
          <Button
            aria-label={`Remove one ${item.name}`}
            onClick={() => setQuantity(id, item.quantity - 1)}
          >
            &ndash;
          </Button>
          <span>{item.quantity}</span>
          <Button
            aria-label={`Add one ${item.name}`}
            disabled={item.quantity >= MAX_QUANTITY}
            onClick={() => setQuantity(id, item.quantity + 1)}
          >
            +
          </Button>
        </div>

        <Button $px={16} onClick={() => setQuantity(id, 0)}>
          Delete
        </Button>
      </Section>
    </CartIte>
  );
}
