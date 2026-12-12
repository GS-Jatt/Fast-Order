import styled from "styled-components";
import { Button } from "../../ui/Button";
import { Link } from "react-router-dom";
import { format, isToday } from "date-fns";
import { formatPaise } from "../../utils/money";
import { ORDER_STATUS_LABELS } from "./orderStatus";

const StyledOrderItem = styled.div`
  padding: 10px 10px;
  margin-top: 0px;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 5px;
  /* color: #02343f; */
  border-bottom: 1px solid #02343f63;
  align-items: center;

  & a {
    color: var(--bg-color);
    text-decoration: none;
  }
`;

const Left = styled.div`
  text-align: left;
  & h3 {
    margin-bottom: 6px;
    font-weight: 600;
  }
`;
const Meddle = styled.div`
  text-align: left;
  & h4 {
    margin-bottom: 6px;
    font-weight: 400;
  }
`;

export default function OrderItem({ order }) {
  const placedAt = new Date(order.createdAt);

  return (
    <StyledOrderItem>
      <Left>
        <h3>
          {order.itemCount} {order.itemCount === 1 ? "Item" : "Items"}
        </h3>
        <h3>{formatPaise(order.totalPaise)}</h3>
      </Left>
      <Meddle>
        <h4>
          {isToday(placedAt)
            ? `Today, ${format(placedAt, "h:mm a")}`
            : format(placedAt, "d MMM yyyy, h:mm a")}
        </h4>
        <h4>{ORDER_STATUS_LABELS[order.status] ?? order.status}</h4>
      </Meddle>
      <Link to={`/orders/${order.id}`}>
        <Button style={{ width: "100%" }}>Details</Button>
      </Link>
    </StyledOrderItem>
  );
}
