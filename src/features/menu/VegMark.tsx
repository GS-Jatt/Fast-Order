import styled from "styled-components";

const Box = styled.span<{ $veg: boolean; $size: number }>`
  display: inline-grid;
  place-items: center;
  flex: none;
  width: ${(p) => p.$size}px;
  height: ${(p) => p.$size}px;
  border: ${(p) => Math.max(1.5, p.$size / 10)}px solid currentColor;
  border-radius: 3px;
  color: ${(p) => (p.$veg ? "var(--color-veg)" : "var(--color-nonveg)")};

  & svg {
    width: 58%;
    height: 58%;
  }
`;

/**
 * The Indian food mark: a green square with a dot for vegetarian, a
 * brown square with a triangle for non-vegetarian. Shape and label differ,
 * so it never relies on colour alone.
 */
interface VegMarkProps {
  isVeg: boolean;
  /** Width and height in px. */
  size?: number;
  showLabel?: boolean;
  /** Hidden from assistive tech when text beside it already says it. */
  decorative?: boolean;
}

export function VegMark({ isVeg, size = 16, showLabel = false, decorative = false }: VegMarkProps) {
  const label = isVeg ? "Veg" : "Non-veg";
  return (
    <>
      <Box
        $veg={isVeg}
        $size={size}
        {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label, title: label })}
      >
        <svg viewBox="0 0 10 10" aria-hidden="true">
          {isVeg ? (
            <circle cx="5" cy="5" r="4.2" fill="currentColor" />
          ) : (
            <path d="M5 0.8 9.6 9.2H0.4Z" fill="currentColor" />
          )}
        </svg>
      </Box>
      {showLabel && <span aria-hidden="true">{label}</span>}
    </>
  );
}
