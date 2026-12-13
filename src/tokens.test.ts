import css from "./index.css?raw";

type Theme = "light" | "dark";
type Rgb = readonly [number, number, number];

function block(selector: string) {
  const start = css.search(new RegExp(`^${selector.replace(/[[\]"]/g, "\\$&")} \\{`, "m"));
  if (start < 0) throw new Error(`no top-level ${selector} block in index.css`);
  return css.slice(start, css.indexOf("}", start));
}

function declarations(body: string) {
  return new Map([...body.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1] ?? "", (m[2] ?? "").trim()]));
}

const light = declarations(block(":root"));
const tokens: Record<Theme, Map<string, string>> = {
  light,
  dark: new Map([...light, ...declarations(block(':root[data-theme="dark"]'))]),
};

function parseColor(value: string): Rgb {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value);
  if (hex) return [parseInt(hex[1] ?? "", 16), parseInt(hex[2] ?? "", 16), parseInt(hex[3] ?? "", 16)];
  const rgb = /^rgb\((\d+) (\d+) (\d+)\)$/.exec(value);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  throw new Error(`cannot parse colour "${value}" (only opaque #rrggbb and rgb(r g b) are supported)`);
}

function luminance([r, g, b]: Rgb) {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(theme: Theme, fg: string, bg: string) {
  const value = (name: string) => {
    const raw = tokens[theme].get(name);
    if (!raw) throw new Error(`--color-${name} is not declared for ${theme}`);
    return luminance(parseColor(raw));
  };
  const [hi, lo] = [value(fg), value(bg)].sort((a, b) => b - a) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe("colour tokens meet WCAG AA text contrast (4.5:1)", () => {
  it.each([
    ["light", "ink", "bg"],
    ["light", "ink", "surface"],
    ["light", "ink", "surface-sunk"],
    ["light", "ink-muted", "bg"],
    ["light", "ink-muted", "surface"],
    ["light", "ink-muted", "surface-sunk"],
    ["light", "on-brand", "brand"],
    ["light", "danger", "surface"],
    ["light", "on-shell", "shell"],
    ["dark", "ink", "bg"],
    ["dark", "ink", "surface"],
    ["dark", "ink", "surface-sunk"],
    ["dark", "ink-muted", "bg"],
    ["dark", "ink-muted", "surface"],
    ["dark", "ink-muted", "surface-sunk"],
    ["dark", "on-brand", "brand"],
    ["dark", "danger", "surface"],
    ["dark", "on-shell", "shell"],
  ] as const)("%s: %s on %s", (theme, fg, bg) => {
    expect(contrast(theme, fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
