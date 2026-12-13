import { useSyncExternalStore } from "react";
import styled from "styled-components";
import { LuMoon, LuSun } from "react-icons/lu";
import { currentTheme, subscribeToTheme, toggleTheme } from "./theme";

const Toggle = styled.button`
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);

  &:hover {
    background: var(--color-shell-hover);
  }
  &:focus-visible {
    outline-color: currentColor;
  }
`;

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme);
  const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Toggle type="button" onClick={toggleTheme} aria-label={nextLabel} title={nextLabel}>
      {theme === "dark" ? <LuSun size={20} aria-hidden /> : <LuMoon size={20} aria-hidden />}
    </Toggle>
  );
}
