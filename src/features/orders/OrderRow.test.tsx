import { screen } from "@testing-library/react";
import { ORDER_ID, OTHER_ORDER_ID, anOrderSummary } from "../../test/builders";
import { renderWithStore } from "../../test/renderWithStore";
import OrderRow from "./OrderRow";

describe("OrderRow", () => {
  it("tells each Order again button apart by its order", () => {
    renderWithStore(
      <ul>
        <OrderRow order={anOrderSummary({ id: ORDER_ID })} />
        <OrderRow order={anOrderSummary({ id: OTHER_ORDER_ID, createdAt: "2026-12-01T09:30:00Z" })} />
      </ul>,
    );

    const [first, second] = screen.getAllByRole("button", { name: "Order again" });

    expect(first).toHaveAccessibleDescription(/^Order 8F6A1C2E, /);
    expect(second).toHaveAccessibleDescription(/^Order 3B9D07AA, /);
  });
});
