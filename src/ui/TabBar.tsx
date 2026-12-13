import { NavLink, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useSelector } from "react-redux";
import { LuChefHat, LuScrollText, LuUtensils, LuClock } from "react-icons/lu";
import { selectCurrentUser } from "../features/auth/authSlice";
import { useCart } from "../features/cart/useCart";
import { formatPaise } from "../utils/money";

const Dock = styled.div`
  position: fixed;
  inset: auto 0 0;
  z-index: 20;
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--color-surface);
  box-shadow: 0 -1px 0 var(--color-line), var(--shadow-2);

  @media (min-width: 1100px) {
    display: none;
  }
`;

const Tabs = styled.nav<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$count}, 1fr);
  height: var(--tabbar-h);
`;

const Tab = styled(NavLink)`
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 2px;
  color: var(--color-ink-muted);
  font-size: var(--text-xs);
  font-weight: 600;
  text-decoration: none;

  &.active {
    color: var(--color-brand);
  }
  &.active::before {
    content: "";
    position: absolute;
    top: 0;
    width: 2.5rem;
    height: 3px;
    border-radius: 0 0 3px 3px;
    background: currentColor;
  }
`;

const Badge = styled.span`
  position: absolute;
  top: 8px;
  left: calc(50% + 6px);
  min-width: 1.25rem;
  padding: 0 4px;
  border-radius: var(--radius-pill);
  background: var(--color-brand);
  color: var(--color-on-brand);
  font-size: 0.6875rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1.25rem;
  text-align: center;
`;

const Summary = styled(NavLink)`
  position: absolute;
  bottom: calc(100% + var(--space-3));
  left: var(--space-3);
  right: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 52px;
  padding: 0 var(--space-4);
  border-radius: var(--radius-pill);
  background: var(--color-ink);
  color: var(--color-bg);
  box-shadow: var(--shadow-2);
  text-decoration: none;
  font-weight: 600;

  & strong {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
  }
`;

/** Routes where the floating bill summary would cover the bill itself. */
const NO_SUMMARY = ["/cart", "/checkout"];

export default function TabBar() {
  const { cart, itemCount } = useCart();
  const { pathname } = useLocation();
  const showSummary = itemCount > 0 && !NO_SUMMARY.includes(pathname);
  const isStaff = useSelector(selectCurrentUser)?.role === "staff";

  return (
    <Dock>
      {showSummary && (
        <Summary to="/cart">
          <LuScrollText size={20} aria-hidden />
          {itemCount} {itemCount === 1 ? "item" : "items"} · View bill
          <strong>{formatPaise(cart.totalPaise)}</strong>
        </Summary>
      )}
      <Tabs aria-label="Main" $count={isStaff ? 4 : 3}>
        <Tab to="/" end>
          <LuUtensils size={22} aria-hidden />
          Menu
        </Tab>
        <Tab to="/orders">
          <LuClock size={22} aria-hidden />
          Orders
        </Tab>
        {isStaff && (
          <Tab to="/kitchen">
            <LuChefHat size={22} aria-hidden />
            Kitchen
          </Tab>
        )}
        <Tab to="/cart" aria-label={`Bill, ${itemCount} items`}>
          <LuScrollText size={22} aria-hidden />
          Bill
          {itemCount > 0 && <Badge aria-hidden>{itemCount}</Badge>}
        </Tab>
      </Tabs>
    </Dock>
  );
}
