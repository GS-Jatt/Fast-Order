import styled from "styled-components";
import { StyledLink } from "../../page/Oders";
import { useParams } from "react-router-dom";
import OrderDetailItem from "./OrderDetailItem";
import { StateMessage as Empty } from "../../ui/StateMessage";
import { Skeleton as Loader } from "../../ui/Skeleton";
import { useGetOrderQuery } from "./ordersApi";
import { ORDER_STATUS_LABELS } from "./orderStatus";
import { formatPaise } from "../../utils/money";

const StyledDetails = styled.div`
  padding: 15px;
  /* color: #02343f; */
  & h2 {
    margin-bottom: 7px;
    margin-top: 15px;
  }
  & div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    & h4 {
      margin-top: 15px;
      font-weight: 400;
    }
  }
`;

const Totale = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 10px 6px;
  & > * {
    font-weight: 900;
  }
`;

export default function OrderDetails() {
  const { id } = useParams();
  const { data: order, isLoading, isError } = useGetOrderQuery(id);
  const shortId = id.slice(0, 8).toUpperCase();

  if (isLoading) return <Loader />;
  if (isError) {
    return (
      <StyledDetails>
        <StyledLink to="/orders"> &larr; Back to orders</StyledLink>
        <h2>Order #{shortId}</h2>
        <Empty>Order not found</Empty>
      </StyledDetails>
    );
  }
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <StyledDetails>
      <StyledLink to="/orders"> &larr; Back to orders</StyledLink>
      <div>
        <h2>Order #{shortId}</h2>
        <h4>
          Status:{" "}
          <strong>{ORDER_STATUS_LABELS[order.status] ?? order.status}</strong>
        </h4>
      </div>
      {order.items.map((item) => (
        <OrderDetailItem key={item.menuItemId} item={item} />
      ))}
      <Totale>
        <h3>{itemCount}</h3>
        <h3>Total</h3>
        <h3>{formatPaise(order.totalPaise)}</h3>
      </Totale>
      <p>
        Delivering to <strong>{order.deliveryName}</strong>, {order.address} (
        {order.phone})
      </p>
      {order.note && <p>Note: {order.note}</p>}
    </StyledDetails>
  );
}
