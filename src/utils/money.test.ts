import { formatPaise } from "./money";

describe("formatPaise", () => {
  it.each([
    [24900, "₹249"],
    [24950, "₹249.50"],
    [1, "₹0.01"],
    [0, "₹0"],
    [1_000_000, "₹10,000"],
    [10_000_000, "₹1,00,000"],
  ])("formats %i paise as %s", (paise, expected) => {
    expect(formatPaise(paise)).toBe(expected);
  });
});
