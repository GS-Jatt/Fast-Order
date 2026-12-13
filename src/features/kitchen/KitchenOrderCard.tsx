import { useState } from "react";
import styled from "styled-components";
import toast from "react-hot-toast";
import { LuMessageSquare } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { useConfirmFocus } from "../../ui/useConfirmFocus";
import { formatPaise } from "../../utils/money";
import { formatPlacedAt, shortOrderId } from "../orders/orderFormat";
import { canCancel, nextStatus, statusLabel } from "../orders/orderStatus";
import { StatusBadge } from "../orders/StatusBadge";
import type { Order, OrderStatus } from "../orders/types";
import { isConflict, useUpdateOrderStatusMutation } from "./kitchenApi";
import { NEXT_ACTION_LABELS, isBoardStatus } from "./kitchenActions";

const Card = styled.article`
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
`;

const Head = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-3);

  & h3 {
    font-size: var(--text-md);
    font-weight: 750;
    font-variant-numeric: tabular-nums;
  }
  & time {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
`;

const Who = styled.p`
  font-weight: 600;
  overflow-wrap: anywhere;
`;

const Items = styled.ul`
  display: grid;
  gap: var(--space-1);
  list-style: none;

  & strong {
    font-variant-numeric: tabular-nums;
  }
`;

const Note = styled.p`
  display: flex;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-amber-soft);
  color: var(--color-ink);
  font-size: var(--text-sm);
  overflow-wrap: anywhere;

  & svg {
    flex: none;
    margin-top: 2px;
    color: var(--color-amber);
  }
`;

const Foot = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px dashed var(--color-line);

  & > strong {
    margin-right: auto;
    font-variant-numeric: tabular-nums;
  }
`;

const Confirm = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
  width: 100%;

  & p {
    flex-basis: 100%;
    font-weight: 650;
  }
`;

/* The board's columns are narrow on wide screens: there the next step gets
   the card's full width instead of wrapping alone to the left. */
const NextButton = styled(Button)`
  @media (min-width: 1100px) {
    flex-basis: 100%;
  }
`;

const DangerButton = styled(Button)`
  background: var(--color-danger);
  color: var(--color-on-brand);

  &:hover:not(:disabled) {
    background: var(--color-danger);
    filter: brightness(0.92);
  }
`;

/**
 * One order on the kitchen board: who, what, and the next step. Cancelling
 * asks once more, since it can't be undone.
 */
export function KitchenOrderCard({ order }: { order: Order }) {
  const [update, { isLoading }] = useUpdateOrderStatusMutation();
  const [confirming, setConfirming] = useState(false);
  const { keepRef, triggerRef } = useConfirmFocus(confirming);
  const next = nextStatus(order.status);
  const short = shortOrderId(order.id);

  async function move(status: OrderStatus) {
    try {
      await update({ id: order.id, status }).unwrap();
      toast.success(
        `Order #${short} is now ${statusLabel(status).toLowerCase()}`,
      );
    } catch (err) {
      toast.error(
        isConflict(err)
          ? "Someone else already moved this order"
          : apiErrorMessage(err),
      );
    } finally {
      setConfirming(false);
    }
  }

  return (
    <Card aria-labelledby={`kitchen-order-${order.id}`}>
      <Head>
        <h3 id={`kitchen-order-${order.id}`}>#{short}</h3>
        <time dateTime={order.createdAt}>
          {formatPlacedAt(order.createdAt)}
        </time>
      </Head>
      <Who>{order.deliveryName}</Who>
      <Items aria-label="Items">
        {order.items.map((item) => (
          <li key={item.menuItemId}>
            <strong>{item.quantity} ×</strong> {item.name}
          </li>
        ))}
      </Items>
      {order.note && (
        <Note>
          <LuMessageSquare size={16} aria-hidden />
          <span>
            <span className="visually-hidden">Note: </span>
            {order.note}
          </span>
        </Note>
      )}
      <Foot>
        <strong>{formatPaise(order.totalPaise)}</strong>
        {!next && <StatusBadge status={order.status} />}
        {confirming ? (
          <Confirm role="group" aria-label={`Cancel order #${short}?`}>
            <p>Cancel this order?</p>
            <Button
              type="button"
              $variant="ghost"
              $size="sm"
              disabled={isLoading}
              ref={keepRef}
              onClick={() => setConfirming(false)}
            >
              Keep it
            </Button>
            <DangerButton
              type="button"
              $size="sm"
              disabled={isLoading}
              onClick={() => move("cancelled")}
            >
              Yes, cancel
            </DangerButton>
          </Confirm>
        ) : (
          <>
            {canCancel(order.status) && (
              <Button
                type="button"
                $variant="quiet"
                $size="sm"
                disabled={isLoading}
                ref={triggerRef}
                onClick={() => setConfirming(true)}
              >
                Cancel order
              </Button>
            )}
            {next && isBoardStatus(order.status) && (
              <NextButton
                type="button"
                $size="sm"
                disabled={isLoading}
                onClick={() => move(next)}
              >
                {NEXT_ACTION_LABELS[order.status]}
              </NextButton>
            )}
          </>
        )}
      </Foot>
    </Card>
  );
}
