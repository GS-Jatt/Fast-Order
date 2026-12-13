import { useParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import styled from "styled-components";
import { LuArrowLeft, LuCircleSlash, LuWifiOff } from "react-icons/lu";
import { BackLink } from "../../ui/BackLink";
import { Button } from "../../ui/Button";
import NotFound from "../../ui/NotFound";
import { Receipt } from "../../ui/Receipt";
import { ReceiptHead, ReceiptNote, ReceiptTotal } from "../../ui/ReceiptParts";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import { formatPaise } from "../../utils/money";
import { formatPlacedAt, shortOrderId } from "./orderFormat";
import { nextStatus } from "./orderStatus";
import { useGetOrderQuery } from "./ordersApi";
import { useOrderEvents } from "./useOrderEvents";
import { ReorderButton } from "./ReorderButton";
import { StatusBadge } from "./StatusBadge";
import { StatusTimeline } from "./StatusTimeline";

const Title = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  margin-bottom: var(--space-5);

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
  & p {
    flex-basis: 100%;
    order: 1;
    color: var(--color-ink-muted);
  }
`;

/* Ends the title row on wide screens; on phones it wraps under the date. */
const Again = styled(ReorderButton)`
  order: 2;

  @media (min-width: 720px) {
    order: 0;
    margin-left: auto;
  }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1fr) var(--panel-w);
    align-items: start;
  }
`;

const Card = styled.section`
  /* Same side cap as Receipt: 7.5vw is the token's own 24px at 320px. */
  padding: var(--space-5) min(var(--space-5), 7.5vw);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);

  & h2 {
    margin-bottom: var(--space-4);
    font-size: var(--text-lg);
    font-weight: 750;
  }
  & + & {
    margin-top: var(--space-4);
  }
`;

const Cancelled = styled.p`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-danger);
  font-weight: 650;
`;

const Delivery = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-2) var(--space-4);

  & dt {
    color: var(--color-ink-muted);
  }
  & dd {
    overflow-wrap: anywhere;
  }
`;

const Lines = styled.ul`
  list-style: none;

  & li {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-3) 0;
    border-bottom: 1px dashed var(--color-line);
  }
  & small {
    display: block;
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
  & strong {
    font-weight: 700;
  }
`;

function Back() {
  return (
    <BackLink to="/orders">
      <LuArrowLeft size={18} aria-hidden /> Orders
    </BackLink>
  );
}

export default function OrderPage() {
  const { id } = useParams();
  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetOrderQuery(id ?? skipToken);
  // Streams only once the order is known to still be moving: a delivered or
  // cancelled one won't change again. Opening resyncs, so nothing is missed.
  const isLive = order !== undefined && nextStatus(order.status) !== null;
  const announcement = useOrderEvents(isLive ? order.id : null);

  if (isLoading) {
    return (
      <>
        <Back />
        <Skeleton $w="14rem" $h="2rem" />
        <Layout style={{ marginTop: "var(--space-5)" }} aria-hidden="true">
          <Skeleton $h="12rem" $radius="var(--radius-md)" />
          <Skeleton $h="16rem" $radius="var(--radius-md)" />
        </Layout>
      </>
    );
  }
  // Someone else's order is a 404 too; a malformed id is a 400.
  const status = error && "status" in error ? error.status : undefined;
  if (status === 404 || status === 400) {
    return <NotFound title="We couldn't find that order" />;
  }
  if (isError) {
    return (
      <>
        <Back />
        <StateMessage
          alert
          icon={<LuWifiOff size={40} aria-hidden />}
          title="We couldn't load this order"
          action={
            <Button type="button" onClick={refetch}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </StateMessage>
      </>
    );
  }

  // Only a skipped query (no id in the URL) gets here without data.
  if (!order) return null;

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <Back />
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <Title>
        <h1>Order #{shortOrderId(order.id)}</h1>
        <StatusBadge status={order.status} />
        <Again orderId={order.id} />
        <p>Placed {formatPlacedAt(order.createdAt)}</p>
      </Title>
      <Layout>
        <div>
          <Card aria-labelledby="progress-title">
            <h2 id="progress-title">Progress</h2>
            {order.status === "cancelled" ? (
              <Cancelled>
                <LuCircleSlash size={20} aria-hidden /> This order was cancelled
                by the restaurant.
              </Cancelled>
            ) : (
              <StatusTimeline status={order.status} />
            )}
          </Card>
          <Card aria-labelledby="delivery-title">
            <h2 id="delivery-title">Delivery</h2>
            <Delivery>
              <dt>Name</dt>
              <dd>{order.deliveryName}</dd>
              <dt>Phone</dt>
              <dd>{order.phone}</dd>
              <dt>Address</dt>
              <dd>{order.address}</dd>
              {order.note && (
                <>
                  <dt>Note</dt>
                  <dd>{order.note}</dd>
                </>
              )}
            </Delivery>
          </Card>
        </div>
        <Receipt label="Order items">
          <ReceiptHead>
            <h2>Items</h2>
            <span>
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </ReceiptHead>
          <Lines>
            {order.items.map((item) => (
              <li key={item.menuItemId}>
                <span>
                  {item.name}
                  <small>
                    {item.quantity} × {formatPaise(item.unitPricePaise)}
                  </small>
                </span>
                <strong>{formatPaise(item.lineTotalPaise)}</strong>
              </li>
            ))}
          </Lines>
          <ReceiptTotal>
            <span>Total</span>
            <strong>{formatPaise(order.totalPaise)}</strong>
          </ReceiptTotal>
          <ReceiptNote>Cash on delivery.</ReceiptNote>
        </Receipt>
      </Layout>
    </>
  );
}
