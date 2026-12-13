import { NavLink } from "react-router-dom";
import styled from "styled-components";

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-3) 0 var(--space-5);
`;

const Link = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-pill);
  color: var(--color-ink);
  font-weight: 650;
  text-decoration: none;

  &.active {
    border-color: var(--color-ink);
    background: var(--color-ink);
    color: var(--color-bg);
  }
`;

/** Switches between the staff order board and the menu editor. */
export function KitchenNav() {
  return (
    <Nav aria-label="Kitchen">
      <Link to="/kitchen" end>
        Orders
      </Link>
      <Link to="/kitchen/menu">Menu</Link>
    </Nav>
  );
}
