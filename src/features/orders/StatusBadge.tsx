import styled from "styled-components";
import { statusLabel } from "./orderStatus";
import type { OrderStatus } from "./types";

/** [background, text] per status. */
const TONES: Record<OrderStatus, [string, string]> = {
  placed: ["var(--color-surface-sunk)", "var(--color-ink)"],
  accepted: ["var(--color-surface-sunk)", "var(--color-ink)"],
  preparing: ["var(--color-amber-soft)", "var(--color-amber)"],
  out_for_delivery: ["var(--color-brand-soft)", "var(--color-brand)"],
  delivered: ["var(--color-ok-soft)", "var(--color-ok)"],
  cancelled: ["var(--color-danger-soft)", "var(--color-danger)"],
};

const Badge = styled.span<{ $status: OrderStatus }>`
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px var(--space-3);
  border-radius: var(--radius-pill);
  background: ${(p) => (TONES[p.$status] ?? TONES.placed)[0]};
  color: ${(p) => (TONES[p.$status] ?? TONES.placed)[1]};
  font-size: var(--text-sm);
  font-weight: 700;
  white-space: nowrap;

  &::before {
    content: "";
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: currentColor;
  }
`;

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge $status={status}>{statusLabel(status)}</Badge>;
}
