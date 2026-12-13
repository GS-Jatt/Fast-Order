import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { LuClock, LuLogOut, LuUser } from "react-icons/lu";
import { signOut } from "../app/api";
import { useAppDispatch } from "../app/hooks";
import type { User } from "../features/auth/types";

const Wrap = styled.div`
  position: relative;
`;

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  max-width: 12rem;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
  font-weight: 600;
  cursor: pointer;

  &:hover,
  &[aria-expanded="true"] {
    background: var(--color-shell-hover);
  }
  &:focus-visible {
    outline-color: currentColor;
  }
  & span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* Phones keep the name for screen readers only, so the header fits at 320px. */
  @media (max-width: 479px) {
    & span {
      position: absolute;
      width: 1px;
      height: 1px;
      clip: rect(0 0 0 0);
    }
  }
`;

const Panel = styled.div`
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  min-width: 13rem;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-ink);
  box-shadow: var(--shadow-2);
`;

const Who = styled.p`
  padding: var(--space-2) var(--space-3) var(--space-3);
  border-bottom: 1px solid var(--color-line);
  margin-bottom: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  overflow-wrap: anywhere;

  & strong {
    display: block;
    color: var(--color-ink);
    font-size: var(--text-md);
  }
`;

const itemStyles = `
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 44px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: inherit;
  font-weight: 600;
  text-align: left;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    background: var(--color-surface-sunk);
  }
`;
const ItemLink = styled(Link)`
  ${itemStyles}
`;
const ItemButton = styled.button`
  ${itemStyles}
`;

export default function AccountMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(e: PointerEvent) {
      if (!(e.target instanceof Node) || !wrapRef.current?.contains(e.target))
        setOpen(false);
    }
    function closeOnEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <Wrap ref={wrapRef}>
      <Trigger
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <LuUser size={20} aria-hidden />
        <span>{user.name}</span>
      </Trigger>
      {open && (
        <Panel id={panelId}>
          <Who>
            <strong>{user.name}</strong>
            {user.email}
          </Who>
          <ItemLink to="/orders" onClick={() => setOpen(false)}>
            <LuClock size={18} aria-hidden /> Your orders
          </ItemLink>
          <ItemButton type="button" onClick={() => dispatch(signOut())}>
            <LuLogOut size={18} aria-hidden /> Sign out
          </ItemButton>
        </Panel>
      )}
    </Wrap>
  );
}
