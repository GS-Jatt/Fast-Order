import { homePathFor, landingPathFor, loginPathFor, safeNextPath } from "./safeNextPath";
import { aCustomer, aStaffMember } from "../../test/renderWithStore";

describe("safeNextPath", () => {
  it("keeps a same-site path", () => {
    expect(safeNextPath("/orders/abc?tab=1")).toBe("/orders/abc?tab=1");
  });

  it.each([
    ["another site", "https://evil.example/"],
    ["a protocol-relative URL", "//evil.example/"],
    ["a backslash trick", "/\\evil.example/"],
    ["a relative path", "orders"],
    ["no value", null],
  ])("falls back for %s", (_case, next) => {
    expect(safeNextPath(next, "/home")).toBe("/home");
  });
});

describe("landingPathFor", () => {
  it("sends staff from a shopping link to the kitchen", () => {
    expect(landingPathFor(aStaffMember, "/checkout")).toBe("/kitchen");
  });

  it("lets staff follow a link to a kitchen page or an order", () => {
    expect(landingPathFor(aStaffMember, "/kitchen/menu")).toBe("/kitchen/menu");
    expect(landingPathFor(aStaffMember, "/orders/abc")).toBe("/orders/abc");
  });

  it("sends staff with no link to the kitchen and customers to the menu", () => {
    expect(landingPathFor(aStaffMember, null)).toBe("/kitchen");
    expect(landingPathFor(aCustomer, null)).toBe("/");
  });

  it("keeps a customer's link", () => {
    expect(landingPathFor(aCustomer, "/checkout")).toBe("/checkout");
  });

  it("keeps a signed-out visitor's link for after sign-in", () => {
    expect(landingPathFor(null, "/checkout")).toBe("/checkout");
  });
});

describe("homePathFor and loginPathFor", () => {
  it("homes staff at the kitchen", () => {
    expect(homePathFor(aStaffMember)).toBe("/kitchen");
    expect(homePathFor(null)).toBe("/");
  });

  it("puts the current page in the login link", () => {
    expect(loginPathFor({ pathname: "/orders/abc", search: "?x=1" })).toBe("/login?next=%2Forders%2Fabc%3Fx%3D1");
  });
});
