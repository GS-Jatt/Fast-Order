import { canCancel, nextStatus, statusLabel } from "./orderStatus";

describe("nextStatus", () => {
  it.each([
    ["placed", "accepted"],
    ["accepted", "preparing"],
    ["preparing", "out_for_delivery"],
    ["out_for_delivery", "delivered"],
    ["delivered", null],
    ["cancelled", null],
  ] as const)("moves %s to %s", (status, next) => {
    expect(nextStatus(status)).toBe(next);
  });
});

describe("canCancel", () => {
  it.each([
    ["placed", true],
    ["accepted", true],
    ["preparing", true],
    ["out_for_delivery", false],
    ["delivered", false],
    ["cancelled", false],
  ] as const)("for %s is %s", (status, allowed) => {
    expect(canCancel(status)).toBe(allowed);
  });
});

describe("statusLabel", () => {
  it.each([
    ["placed", "Placed"],
    ["accepted", "Accepted"],
    ["preparing", "Preparing"],
    ["out_for_delivery", "Out for delivery"],
    ["delivered", "Delivered"],
    ["cancelled", "Cancelled"],
  ] as const)("names %s as %s", (status, label) => {
    expect(statusLabel(status)).toBe(label);
  });
});
