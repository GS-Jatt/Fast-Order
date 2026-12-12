import styled, { css } from "styled-components";
import CartItem from "./cartItem";
import { Button } from "../../ui/Button";
import { StateMessage as Empty } from "../../ui/StateMessage";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "./useCart";
import { formatPaise } from "../../utils/money";

const List = styled.ul`
  padding: 10px;
`;

const BigButton = styled(Button)`
  padding: 17px 20px;
  width: 143px;
  height: auto;
  margin-right: 3%;
  margin-left: 10px;
  margin-top: 10px;
  ${(props) =>
    props.$ghost
      ? css`
          background-color: transparent;
          color: var(--main-color);
        `
      : ""}
`;
const CartTotal = styled.div`
  display: flex;
  padding: 10px 10px;
  border-top: 1px solid rgb(2, 52, 63);
  color: #02343f;
  & span {
    margin-left: 140px;
  }
`;

export default function CartOverview() {
  const { cart, itemCount: numItem, clear } = useCart();
  const navigate = useNavigate();
  const hasSoldOut = cart.items.some((line) => line.soldOut);

  function handleClear() {
    clear();
    toast.success("Cart cleared");
    navigate("/");
  }

  if (!numItem)
    return <Empty>Your cart is empty. Start adding something tasty.</Empty>;

  return (
    <>
      <List>
        {cart.items.map((item) => (
          <CartItem item={item} key={item.menuItemId} />
        ))}
      </List>
      <CartTotal>
        <h3>
          {numItem} {numItem === 1 ? "Item" : "Items"}{" "}
          <span> {formatPaise(cart.totalPaise)}</span>
        </h3>
      </CartTotal>
      {hasSoldOut && (
        <Empty>Remove sold-out items before you order.</Empty>
      )}
      <BigButton disabled={hasSoldOut} onClick={() => navigate("/checkout")}>
        ORDER
      </BigButton>
      <BigButton $ghost onClick={handleClear}>
        CLEAR CART
      </BigButton>
    </>
  );
}
