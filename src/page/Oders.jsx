import { Link } from "react-router-dom";
import styled from "styled-components";
import { Empty } from "../ui/Empty";
import OrderItem from "../features/orders/OrderItem";
import Loader from "../ui/Loader";
import { useGetOrdersQuery } from "../features/orders/ordersApi";

const StyledOders = styled.div`
  padding: 10px;
`;
export const StyledLink = styled(Link)`
  display: inline-block;
  font-weight: 700;
  color: #245ea0;
  text-decoration: none;
  margin-bottom: 10px;
  margin-top: 10px;
`;

export default function Oders() {
  const { data: orders, isLoading, isError } = useGetOrdersQuery();

  if (isLoading) return <Loader />;

  return (
    <StyledOders>
      <StyledLink to={"/"}> &larr; Back to menu</StyledLink>
      {isError ? (
        <Empty>We couldn&apos;t load your orders. Please try again.</Empty>
      ) : !orders.length ? (
        <Empty>Looks like you haven&apos;t placed an order yet</Empty>
      ) : (
        orders.map((order) => <OrderItem key={order.id} order={order} />)
      )}
    </StyledOders>
  );
}
