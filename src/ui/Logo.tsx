import { Link } from "react-router-dom";
import styled from "styled-components";

const Home = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  color: inherit;
  text-decoration: none;
  font-size: var(--text-xl);
  font-weight: 800;
  letter-spacing: -0.03em;
  border-radius: var(--radius-sm);

  &:focus-visible {
    outline-color: currentColor;
  }
  & svg {
    flex: none;
  }
  /* About 280px of bar at default text, so only large text on a phone hides
     it; the link keeps its "Fast Order, menu" name. */
  @container (max-width: 16rem) {
    & span {
      display: none;
    }
  }
`;

/** The same drawing as public/favicon.svg, in the current text colour so it fits any header. */
function Mark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path fill="var(--color-shell)" d="M9 7h14v4.5h-9.2v3.2h7.7v4.4h-7.7V25H9z" />
      <circle cx="23" cy="22" r="3" fill="var(--color-shell)" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Home to="/" aria-label="Fast Order, menu">
      <Mark />
      <span aria-hidden="true">Fast Order</span>
    </Home>
  );
}
