import { useState } from "react";
import styled from "styled-components";
import { LuChefHat, LuWifiOff } from "react-icons/lu";
import { useAppSelector } from "../../app/hooks";
import { Button } from "../../ui/Button";
import { Skeleton } from "../../ui/Skeleton";
import { StateMessage } from "../../ui/StateMessage";
import { selectCurrentUser } from "../auth/authSlice";
import { nextStatus } from "../orders/orderStatus";
import type { Order } from "../orders/types";
import { useGetKitchenOrdersQuery } from "./kitchenApi";
import { BOARD_COLUMNS, columnTitle, type BoardStatus } from "./kitchenActions";
import { KitchenNav } from "./KitchenNav";
import { KitchenOrderCard } from "./KitchenOrderCard";
import { useKitchenEvents } from "./useKitchenEvents";

const DONE = "done";
/** The phone tab on show: a board column, or the finished orders. */
type Shown = BoardStatus | typeof DONE;

const Head = styled.header`

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
  & p {
    max-width: 40rem;
    margin-top: var(--space-2);
    color: var(--color-ink-muted);
  }
`;

/* Phones show one status at a time; wide screens show every column. */
const Tabs = styled.div`
  display: flex;
  gap: var(--space-2);
  margin: 0 calc(var(--gutter) * -1) var(--space-4);
  padding: 0 var(--gutter) var(--space-1);
  overflow-x: auto;
  scrollbar-width: none;

  @media (min-width: 1100px) {
    display: none;
  }
`;

const Tab = styled.button`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  flex: none;
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-ink);
  font-weight: 650;
  cursor: pointer;

  &[aria-pressed="true"] {
    border-color: var(--color-ink);
    background: var(--color-ink);
    color: var(--color-bg);
  }
`;

const Count = styled.span`
  min-width: 1.5rem;
  border-radius: var(--radius-pill);
  background: var(--color-surface-sunk);
  color: var(--color-ink);
  font-size: var(--text-xs);
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1.5rem;
  text-align: center;
`;

const Board = styled.div`
  @media (min-width: 1100px) {
    display: grid;
    grid-template-columns: repeat(${BOARD_COLUMNS.length}, minmax(0, 1fr));
    gap: var(--space-4);
    align-items: start;
  }
`;

const Column = styled.section<{ $shown: boolean }>`
  display: ${(p) => (p.$shown ? "grid" : "none")};
  gap: var(--space-3);
  align-content: start;

  & h2 {
    display: none;
  }
  @media (min-width: 1100px) {
    display: grid;
    min-height: 12rem;
    padding: var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-surface-sunk);

    & h2 {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: var(--text-md);
      font-weight: 750;
    }
    & h2 ${Count} {
      background: var(--color-surface);
    }
  }
`;

const Finished = styled(Column)`
  margin-top: var(--space-6);

  @media (min-width: 1100px) {
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
    min-height: 0;
    background: none;
    padding: 0;

    & h2 {
      grid-column: 1 / -1;
    }
  }
`;

const Empty = styled.p`
  padding: var(--space-5) var(--space-3);
  color: var(--color-ink-muted);
  text-align: center;
`;

/** Oldest first, so the order waiting longest is at the top. */
function byAge(a: Order, b: Order) {
  return a.createdAt.localeCompare(b.createdAt);
}

interface LaneProps {
  title: string;
  orders: Order[];
  shown: boolean;
  as?: typeof Column | typeof Finished;
  emptyText: string;
}

function Lane({ title, orders, shown, as = Column, emptyText }: LaneProps) {
  const Section = as;
  const id = `lane-${title.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <Section $shown={shown} aria-labelledby={id}>
      <h2 id={id}>
        {title} <Count>{orders.length}</Count>
      </h2>
      {orders.length === 0 ? (
        <Empty>{emptyText}</Empty>
      ) : (
        orders.map((order) => <KitchenOrderCard key={order.id} order={order} />)
      )}
    </Section>
  );
}

/** The staff order board: new orders on the left, moving right as the kitchen works. */
export default function KitchenPage() {
  const user = useAppSelector(selectCurrentUser);
  // Undefined only if the board had no columns, which ORDER_STEPS rules out.
  const [shown, setShown] = useState<Shown | undefined>(BOARD_COLUMNS[0]);
  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useGetKitchenOrdersQuery();
  useKitchenEvents();

  const head = (
    <>
      <Head>
        <h1>Kitchen</h1>
        {user?.isDemo && (
          <p>
            Demo kitchen: you see orders from demo accounts only. Place one as
            a demo customer in another window to watch it arrive.
          </p>
        )}
      </Head>
      <KitchenNav />
    </>
  );

  if (isLoading) {
    return (
      <>
        {head}
        <Board aria-hidden="true">
          {BOARD_COLUMNS.map((status) => (
            <Skeleton key={status} $h="14rem" $radius="var(--radius-md)" />
          ))}
        </Board>
      </>
    );
  }
  if (isError) {
    return (
      <>
        {head}
        <StateMessage
          alert
          icon={<LuWifiOff size={40} aria-hidden />}
          title="We couldn't load the orders"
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
  if (!orders || orders.length === 0) {
    return (
      <>
        {head}
        <StateMessage
          icon={<LuChefHat size={40} aria-hidden />}
          title="No orders yet"
        >
          New orders show up here as soon as they are placed.
        </StateMessage>
      </>
    );
  }

  const lanes = BOARD_COLUMNS.map((status) => ({
    status,
    title: columnTitle(status),
    orders: orders.filter((order) => order.status === status).sort(byAge),
  }));
  const finished = orders.filter((order) => !nextStatus(order.status));

  return (
    <>
      {head}
      <Tabs role="group" aria-label="Show orders that are">
        {lanes.map((lane) => (
          <Tab
            key={lane.status}
            type="button"
            aria-pressed={shown === lane.status}
            onClick={() => setShown(lane.status)}
          >
            {lane.title} <Count>{lane.orders.length}</Count>
          </Tab>
        ))}
        <Tab
          type="button"
          aria-pressed={shown === DONE}
          onClick={() => setShown(DONE)}
        >
          Done <Count>{finished.length}</Count>
        </Tab>
      </Tabs>
      <Board>
        {lanes.map((lane) => (
          <Lane
            key={lane.status}
            title={lane.title}
            orders={lane.orders}
            shown={shown === lane.status}
            emptyText="Nothing here"
          />
        ))}
      </Board>
      <Lane
        as={Finished}
        title="Finished today"
        orders={finished}
        shown={shown === DONE}
        emptyText="Delivered and cancelled orders show here for a day."
      />
    </>
  );
}
