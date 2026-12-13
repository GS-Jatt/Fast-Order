import styled from "styled-components";
import {
  LuBike,
  LuCheck,
  LuChefHat,
  LuPackageCheck,
  LuScrollText,
} from "react-icons/lu";
import type { IconType } from "react-icons";
import { ORDER_STEPS, statusLabel, type OrderStep } from "./orderStatus";
import type { OrderStatus } from "./types";

type StepState = "done" | "current" | "todo";

const ICONS: Record<OrderStep, IconType> = {
  placed: LuScrollText,
  accepted: LuCheck,
  preparing: LuChefHat,
  out_for_delivery: LuBike,
  delivered: LuPackageCheck,
};

const Steps = styled.ol`
  display: grid;
  list-style: none;

  @media (min-width: 720px) {
    grid-template-columns: repeat(${ORDER_STEPS.length}, 1fr);
  }
`;

const Step = styled.li<{ $state: StepState }>`
  --dot: 2.5rem;
  position: relative;
  display: grid;
  grid-template-columns: var(--dot) 1fr;
  align-items: center;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  color: ${(p) => (p.$state === "todo" ? "var(--color-ink-muted)" : "var(--color-ink)")};
  font-weight: ${(p) => (p.$state === "current" ? 750 : 500)};

  /* The rail between dots: down on phones, across on wider screens. */
  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: var(--dot);
    left: calc(var(--dot) / 2 - 1px);
    width: 2px;
    height: calc(100% - var(--dot));
    background: ${(p) => (p.$state === "done" ? "var(--color-brand)" : "var(--color-line)")};
  }

  &:last-child {
    padding-bottom: 0;
  }

  @media (min-width: 720px) {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
    gap: var(--space-2);
    padding-bottom: 0;

    &:not(:last-child)::after {
      top: calc(var(--dot) / 2 - 1px);
      left: calc(50% + var(--dot) / 2);
      width: calc(100% - var(--dot));
      height: 2px;
    }
  }
`;

const Dot = styled.span<{ $state: StepState }>`
  display: grid;
  place-items: center;
  width: var(--dot);
  height: var(--dot);
  border-radius: 50%;
  border: 2px solid
    ${(p) => (p.$state === "todo" ? "var(--color-line-strong)" : "var(--color-brand)")};
  background: ${(p) => (p.$state === "todo" ? "var(--color-surface)" : "var(--color-brand)")};
  color: ${(p) => (p.$state === "todo" ? "var(--color-ink-muted)" : "var(--color-on-brand)")};
  box-shadow: ${(p) => (p.$state === "current" ? "0 0 0 6px var(--color-brand-soft)" : "none")};
  transition:
    background-color var(--dur-med) var(--ease-out),
    box-shadow var(--dur-med) var(--ease-out);
`;

/** Where the order is on its way from placed to delivered. Not used for cancelled orders. */
export function StatusTimeline({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STEPS.findIndex((step) => step === status);

  return (
    <Steps aria-label="Order progress">
      {ORDER_STEPS.map((step, index) => {
        const state: StepState =
          index < currentIndex
            ? "done"
            : index === currentIndex
              ? "current"
              : "todo";
        const Icon = ICONS[step];
        return (
          <Step
            key={step}
            $state={state}
            aria-current={state === "current" ? "step" : undefined}
          >
            <Dot $state={state}>
              <Icon size={18} aria-hidden />
            </Dot>
            <span>
              {statusLabel(step)}
              {state === "done" && (
                <span className="visually-hidden"> (done)</span>
              )}
            </span>
          </Step>
        );
      })}
    </Steps>
  );
}
