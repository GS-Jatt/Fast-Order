import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  from { opacity: 1; }
  to { opacity: 0.45; }
`;

/** A placeholder block shown while content loads. Size with `$w` / `$h` (any CSS length). */
export const Skeleton = styled.span<{
  $w?: string;
  $h?: string;
  $radius?: string;
}>`
  display: block;
  width: ${(p) => p.$w ?? "100%"};
  height: ${(p) => p.$h ?? "1em"};
  border-radius: ${(p) => p.$radius ?? "var(--radius-sm)"};
  background: var(--color-surface-sunk);
  animation: ${pulse} 900ms ease-in-out infinite alternate;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
