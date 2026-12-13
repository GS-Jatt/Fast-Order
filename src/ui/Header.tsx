import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { LuScrollText } from "react-icons/lu";
import Logo from "./Logo";
import AccountMenu from "./AccountMenu";
import ThemeToggle from "../features/theme/ThemeToggle";
import { selectCurrentUser } from "../features/auth/authSlice";
import { useCart } from "../features/cart/useCart";
import { loginPathFor } from "../features/auth/safeNextPath";

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  background: var(--color-shell);
  color: var(--color-on-shell);
  box-shadow: var(--shadow-1);
`;

const Inner = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  max-width: var(--content-max);
  height: var(--header-h);
  margin: 0 auto;
  padding: 0 calc(var(--gutter) - var(--space-2)) 0 var(--gutter);
  /* Logo.tsx drops its wordmark when large text leaves no room for it. */
  container-type: inline-size;
`;

const DesktopNav = styled.nav`
  display: none;
  margin-left: var(--space-5);

  @media (min-width: 1100px) {
    display: flex;
    gap: var(--space-1);
  }
`;

const HeaderLink = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-pill);
  color: inherit;
  font-weight: 600;
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);

  &:hover,
  &.active {
    background: var(--color-shell-hover);
  }
  &:focus-visible {
    outline-color: currentColor;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-left: auto;
`;

const Count = styled.span`
  min-width: 1.5rem;
  padding: 0 var(--space-1);
  border-radius: var(--radius-pill);
  background: var(--color-on-shell);
  color: var(--color-shell);
  font-size: var(--text-xs);
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  text-align: center;
`;

const DesktopOnly = styled.span`
  display: none;
  @media (min-width: 1100px) {
    display: contents;
  }
`;

export default function Header() {
  const user = useSelector(selectCurrentUser);
  const { itemCount } = useCart();
  const location = useLocation();

  return (
    <Bar>
      <Inner>
        <Logo />
        <DesktopNav aria-label="Main">
          <HeaderLink to="/" end>
            Menu
          </HeaderLink>
          <HeaderLink to="/orders">Orders</HeaderLink>
          {user?.role === "staff" && (
            <HeaderLink to="/kitchen">Kitchen</HeaderLink>
          )}
        </DesktopNav>
        <Actions>
          <DesktopOnly>
            <HeaderLink to="/cart" aria-label={`Bill, ${itemCount} items`}>
              <LuScrollText size={20} aria-hidden />
              Bill
              {itemCount > 0 && <Count aria-hidden>{itemCount}</Count>}
            </HeaderLink>
          </DesktopOnly>
          <ThemeToggle />
          {user ? (
            <AccountMenu user={user} />
          ) : (
            <HeaderLink to={loginPathFor(location)}>Sign in</HeaderLink>
          )}
        </Actions>
      </Inner>
    </Bar>
  );
}
