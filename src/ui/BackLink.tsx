import { Link } from "react-router-dom";
import styled from "styled-components";

/** Quiet "← Somewhere" link at the top of a sub-page. */
export const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  margin-bottom: var(--space-2);
  color: var(--color-ink-muted);
  font-weight: 600;
  text-decoration: none;

  &:hover {
    color: var(--color-ink);
  }
`;
