import type { ReactNode } from "react";
import styled from "styled-components";

/* The shadow sits on a wrapper: a mask on the paper itself would cut it off. */
const Shadow = styled.div`
  filter: var(--shadow-paper);
`;

/* A paper bill: perforated bottom edge, dashed rules, tabular numbers. */
const Paper = styled.section`
  --perforation: 10px;
  /* 7.5vw is the token at 320px; it caps the sides only under large text. */
  padding: var(--space-5) min(var(--space-5), 7.5vw)
    calc(var(--space-5) + var(--perforation));
  background: var(--color-surface);
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  mask:
    radial-gradient(circle at 50% 100%, transparent 5px, #000 5.5px) bottom /
      14px var(--perforation) repeat-x,
    linear-gradient(#000, #000) top / 100% calc(100% - var(--perforation) + 1px)
      no-repeat;
  font-variant-numeric: tabular-nums;
`;

/** A paper receipt: perforated bottom edge, tabular numbers. Used by the bill and orders. */
export function Receipt({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Shadow>
      <Paper aria-label={label}>{children}</Paper>
    </Shadow>
  );
}
