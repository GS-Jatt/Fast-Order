import styled from "styled-components";
import { Button } from "../../ui/Button";
import { MAX_QUANTITY, useCart } from "../cart/useCart";
import { formatPaise } from "../../utils/money";

export const ListItem = styled.li`
  list-style: none;
  display: flex;
  padding: 10px 0px;
  gap: 10px;
  border-bottom: 1px solid rgb(2, 52, 63);
  /* color: #02343f; */
  &:last-child {
    border: none;
  }
  & img {
    height: 96px;
    border-radius: 12px;
  }

  & h3 {
    /* color: #02343f; */
    font-size: 16px;
  }
  & p {
    font-size: 14px;
  }
`;

const Section2 = styled.section`
  display: flex;
  justify-content: space-between;
  & div {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  & span {
    font-size: 14px;
    font-weight: 600;
    margin: auto 0;
  }
`;

const Section = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: space-between;
`;

export function MenuItem({ item }) {
  const { quantityOf, setQuantity } = useCart();
  const currentQuantity = quantityOf(item.id);
  const inCart = currentQuantity > 0;

  return (
    <ListItem>
      <img src={item.imageUrl} alt={item.name} loading="lazy" />
      <Section>
        <div>
          <h3>{item.name}</h3>
          <p>
            {item.ingredients
              .map((word) => word[0].toUpperCase() + word.slice(1))
              .join(", ")}
          </p>
        </div>

        <Section2>
          <span>{formatPaise(item.pricePaise)}</span>
          <div>
            {inCart && (
              <>
                <Button
                  aria-label={`Remove one ${item.name}`}
                  onClick={() => setQuantity(item.id, currentQuantity - 1)}
                >
                  &ndash;
                </Button>
                <span>{currentQuantity}</span>
                <Button
                  aria-label={`Add one ${item.name}`}
                  disabled={currentQuantity >= MAX_QUANTITY}
                  onClick={() => setQuantity(item.id, currentQuantity + 1)}
                >
                  +
                </Button>
              </>
            )}
            {inCart ? (
              <Button $px={16} onClick={() => setQuantity(item.id, 0)}>
                Delete
              </Button>
            ) : item.soldOut ? (
              <Button $px={16} disabled>
                Sold out
              </Button>
            ) : (
              <Button $px={16} onClick={() => setQuantity(item.id, 1)}>
                Add to Cart
              </Button>
            )}
          </div>
        </Section2>
      </Section>
    </ListItem>
  );
}
