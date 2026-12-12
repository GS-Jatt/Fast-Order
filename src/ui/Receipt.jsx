import styled from "styled-components";

/* The shadow sits on a wrapper: a mask on the paper itself would cut it off. */
const Shadow = styled.div`
  filter: var(--shadow-paper);
`;

/* A paper bill: perforated bottom edge, dashed rules, tabular numbers. */
const Paper = styled.section`
  --perforation: 10px;
  padding: var(--space-5) var(--space-5)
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
export function Receipt({ label, children }) {
  return (
    <Shadow>
      <Paper aria-label={label}>{children}</Paper>
    </Shadow>
  );
}

export const ReceiptHead = styled.header`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px dashed var(--color-line-strong);

  & h1,
  & h2 {
    font-size: var(--text-xl);
    font-weight: 800;
  }
  & span {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
`;

export const ReceiptTotal = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: var(--space-4) 0 var(--space-1);

  & span {
    font-weight: 650;
  }
  & strong {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
`;

export const ReceiptNote = styled.p`
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
`;
