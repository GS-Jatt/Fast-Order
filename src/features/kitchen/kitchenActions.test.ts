import { BOARD_COLUMNS, NEXT_ACTION_LABELS, columnTitle } from "./kitchenActions";

describe("kitchen board", () => {
  it("has a column for every status that still needs the kitchen, in order", () => {
    expect(BOARD_COLUMNS).toEqual(["placed", "accepted", "preparing", "out_for_delivery"]);
  });

  it("titles the placed column New", () => {
    expect(columnTitle("placed")).toBe("New");
  });

  it("titles the other columns by their status", () => {
    expect(columnTitle("out_for_delivery")).toBe("Out for delivery");
  });

  it("names each card's next step for the step it starts", () => {
    expect(NEXT_ACTION_LABELS).toEqual({
      placed: "Accept",
      accepted: "Start cooking",
      preparing: "Send out",
      out_for_delivery: "Mark delivered",
    });
  });
});
