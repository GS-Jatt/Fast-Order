import styled from "styled-components";

/* Head, total and note rows shared by every Receipt. */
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
