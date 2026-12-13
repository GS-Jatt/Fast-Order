import styled from "styled-components";
import { LuHeart } from "react-icons/lu";
import type { MenuItem } from "../menu/types";
import { useFavorites } from "./useFavorites";

const Toggle = styled.button`
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  box-shadow: var(--shadow-1);
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out);

  &:hover {
    color: var(--color-brand);
  }
  &[aria-pressed="true"] {
    color: var(--color-brand);
  }
  &:active {
    transform: scale(0.92);
  }
`;

/** Heart toggle that saves a dish to the user's favourites. */
export function FavoriteButton({ item, className }: { item: MenuItem; className?: string }) {
  const { ids, toggle } = useFavorites();
  const saved = ids.has(item.id);
  return (
    <Toggle
      type="button"
      className={className}
      aria-pressed={saved}
      aria-label={`Save ${item.name} to favourites`}
      onClick={() => toggle(item)}
    >
      <LuHeart size={20} aria-hidden fill={saved ? "currentColor" : "none"} />
    </Toggle>
  );
}
