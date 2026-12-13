import { Link } from "react-router-dom";
import styled from "styled-components";
import { LuClock, LuWifiOff } from "react-icons/lu";
import { Button } from "../../ui/Button";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import OrderRow from "./OrderRow";
import { useGetOrdersQuery } from "./ordersApi";

const Page = styled.div`
  max-width: 44rem;
  margin: 0 auto;

  & h1 {
    margin-bottom: var(--space-4);
    font-size: var(--text-2xl);
    font-weight: 800;
  }
`;

const List = styled.ul`
  display: grid;
  gap: var(--space-3);
  list-style: none;
`;

export default function OrdersPage() {
  const { data: orders, isLoading, isError, refetch } = useGetOrdersQuery();

  let content;
  if (isLoading) {
    content = (
      <List aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <Skeleton $h="72px" $radius="var(--radius-md)" />
          </li>
        ))}
      </List>
    );
  } else if (isError) {
    content = (
      <StateMessage
        alert
        icon={<LuWifiOff size={40} aria-hidden />}
        title="We couldn't load your orders"
        action={
          <Button type="button" onClick={refetch}>
            Try again
          </Button>
        }
      >
        Check your connection and try again.
      </StateMessage>
    );
  } else if (!orders || orders.length === 0) {
    content = (
      <StateMessage
        icon={<LuClock size={40} aria-hidden />}
        title="No orders yet"
        action={
          <Button as={Link} to="/">
            Browse the menu
          </Button>
        }
      >
        When you place an order, you can follow it here.
      </StateMessage>
    );
  } else {
    content = (
      <List>
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </List>
    );
  }

  return (
    <Page>
      <h1>Your orders</h1>
      {content}
    </Page>
  );
}
