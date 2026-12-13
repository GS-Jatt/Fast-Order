import { apiErrorMessage } from "./api";

describe("apiErrorMessage", () => {
  it("shows the API's message as a sentence", () => {
    expect(apiErrorMessage({ status: 409, data: { error: "order is placed, so it can't become delivered" } })).toBe(
      "Order is placed, so it can't become delivered.",
    );
  });

  it("keeps the API's own end punctuation", () => {
    expect(apiErrorMessage({ status: 400, data: { error: "Too many demo accounts!" } })).toBe(
      "Too many demo accounts!",
    );
  });

  it("swaps a known API message for friendlier copy", () => {
    expect(apiErrorMessage({ status: 401, data: { error: "invalid email or password" } })).toBe(
      "That email and password don't match. Try again, or create an account.",
    );
  });

  it.each([
    ["a network failure", { status: "FETCH_ERROR", error: "TypeError: Failed to fetch" }],
    ["a body without an error field", { status: 500, data: "Internal Server Error" }],
    ["nothing at all", undefined],
  ])("falls back to a connection hint for %s", (_case, error) => {
    expect(apiErrorMessage(error)).toBe("Something went wrong. Check your connection and try again.");
  });
});
