import type { ReactNode } from "react";
import styled from "styled-components";

const Box = styled.div`
  display: grid;
  justify-items: center;
  gap: var(--space-3);
  max-width: 32rem;
  margin: var(--space-7) auto;
  padding: 0 var(--space-4);
  text-align: center;

  & svg {
    color: var(--color-brand);
  }
  & h2 {
    font-size: var(--text-xl);
  }
  & p {
    color: var(--color-ink-muted);
  }
  & > :last-child:not(h2, p) {
    margin-top: var(--space-2);
  }
`;

/**
 * Empty, error and not-found states: an optional icon, a title, an
 * explanation and an optional action. `role="alert"` when it reports a failure.
 */
interface StateMessageProps {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Announce it as a failure (`role="alert"`). */
  alert?: boolean;
}

export function StateMessage({
  icon,
  title,
  children,
  action,
  alert = false,
}: StateMessageProps) {
  return (
    <Box role={alert ? "alert" : undefined}>
      {icon}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </Box>
  );
}
