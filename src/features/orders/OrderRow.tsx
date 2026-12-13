import { useId } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { LuChevronRight } from "react-icons/lu";
import { formatPaise } from "../../utils/money";
import { formatPlacedAt, shortOrderId } from "./orderFormat";
import { ReorderButton } from "./ReorderButton";
import { StatusBadge } from "./StatusBadge";
import type { OrderSummary } from "./types";

/*
 * The whole row opens the order through the date link's stretched ::after;
 * "Order again" sits above that layer so it takes its own taps. On phones it
 * drops to its own line so the date and total keep their room.
 */
const Row = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  grid-template-areas:
    "info money chevron"
    "again again again";
  align-items: center;
  gap: var(--space-2) var(--space-4);
  min-height: 72px;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
  transition: box-shadow var(--dur-med) var(--ease-out);

  &:hover {
    box-shadow: var(--shadow-2);
  }
  &:has(a:focus-visible) {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }
  @media (min-width: 720px) {
    grid-template-columns: minmax(0, 1fr) auto auto auto;
    grid-template-areas: "info money again chevron";
  }
  & strong {
    display: block;
    font-weight: 700;
  }
  & small {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
  & .money {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  & > svg {
    grid-area: chevron;
    color: var(--color-ink-muted);
  }
`;

const Info = styled.div`
  grid-area: info;
`;

const Money = styled.div`
  grid-area: money;
`;

const OpenLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    outline: none;
  }
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
`;

const Again = styled(ReorderButton)`
  grid-area: again;
  justify-self: start;
  position: relative;
  z-index: 1;
`;

export default function OrderRow({ order }: { order: OrderSummary }) {
  const titleId = useId();
  const items = `${order.itemCount} ${order.itemCount === 1 ? "item" : "items"}`;

  return (
    <Row>
      <Info>
        <OpenLink id={titleId} to={`/orders/${order.id}`}>
          <span className="visually-hidden">
            Order {shortOrderId(order.id)},{" "}
          </span>
          <strong>{formatPlacedAt(order.createdAt)}</strong>
        </OpenLink>
        <StatusBadge status={order.status} />
      </Info>
      <Money className="money">
        <strong>{formatPaise(order.totalPaise)}</strong>
        <small>{items}</small>
      </Money>
      {/* Every row has one; the description says which order it repeats. */}
      <Again orderId={order.id} $size="sm" aria-describedby={titleId} />
      <LuChevronRight size={20} aria-hidden />
    </Row>
  );
}
