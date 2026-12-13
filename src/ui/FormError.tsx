import styled from "styled-components";

/** A form-level error banner, for failures no single field owns. Render with `role="alert"`. */
export const FormError = styled.p`
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-weight: 600;
`;
