import styled from "styled-components";
import { Bill } from "./Bill";

/** Desktop only: the bill pinned beside the menu so totals change as you add. */
const Aside = styled.aside`
  display: none;

  @media (min-width: 1100px) {
    display: block;
    position: sticky;
    top: calc(var(--header-h) + var(--space-4));
    align-self: start;
    max-height: calc(100dvh - var(--header-h) - var(--space-6));
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-bottom: var(--space-4);
  }
`;

export function BillPanel() {
  return (
    <Aside aria-label="Bill">
      <Bill />
    </Aside>
  );
}
