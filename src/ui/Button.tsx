import styled, { css } from "styled-components";

const sizes = {
  sm: css`
    min-height: 40px;
    padding: 0 var(--space-4);
    font-size: var(--text-sm);
  `,
  md: css`
    min-height: 44px;
    padding: 0 var(--space-5);
    font-size: var(--text-md);
  `,
  lg: css`
    min-height: 52px;
    padding: 0 var(--space-6);
    font-size: var(--text-lg);
  `,
};

const variants = {
  primary: css`
    background: var(--color-brand);
    color: var(--color-on-brand);
    box-shadow: var(--shadow-1);
    &:hover:not(:disabled) {
      background: var(--color-brand-hover);
    }
  `,
  ghost: css`
    background: transparent;
    color: var(--color-ink);
    border-color: var(--color-line-strong);
    &:hover:not(:disabled) {
      background: var(--color-surface-sunk);
    }
  `,
  quiet: css`
    background: transparent;
    color: var(--color-brand);
    &:hover:not(:disabled) {
      background: var(--color-brand-soft);
    }
  `,
};

/** Shared button. `$variant`: primary | ghost | quiet; `$size`: sm | md | lg; `$block` fills the row. */
type Size = keyof typeof sizes;
type Variant = keyof typeof variants;

export const Button = styled.button<{
  $variant?: Variant;
  $size?: Size;
  $block?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  width: ${(p) => (p.$block ? "100%" : "auto")};
  border: 1px solid transparent;
  border-radius: var(--radius-pill);
  font-weight: 650;
  line-height: 1.1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
  ${(p) => sizes[p.$size ?? "md"]}
  ${(p) => variants[p.$variant ?? "primary"]}

  &:active:not(:disabled) {
    transform: scale(0.97);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
    box-shadow: none;
  }
`;
