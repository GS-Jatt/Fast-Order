import { Link } from "react-router-dom";
import styled from "styled-components";
import { LuChevronRight } from "react-icons/lu";
import { formatPaise } from "../../utils/money";
import { formatPlacedAt, shortOrderId } from "./orderFormat";
import { StatusBadge } from "./StatusBadge";

const Row = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  min-height: 72px;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
  color: inherit;
  text-decoration: none;
  transition: box-shadow var(--dur-med) var(--ease-out);

  &:hover {
    box-shadow: var(--shadow-2);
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
    color: var(--color-ink-muted);
  }
`;

export default function OrderRow({ order }) {
  const items = `${order.itemCount} ${order.itemCount === 1 ? "item" : "items"}`;

  return (
    <li>
      <Row to={`/orders/${order.id}`}>
        <div>
          <span className="visually-hidden">
            Order {shortOrderId(order.id)},{" "}
          </span>
          <strong>{formatPlacedAt(order.createdAt)}</strong>
          <StatusBadge status={order.status} />
        </div>
        <div className="money">
          <strong>{formatPaise(order.totalPaise)}</strong>
          <small>{items}</small>
        </div>
        <LuChevronRight size={20} aria-hidden />
      </Row>
    </li>
  );
}
