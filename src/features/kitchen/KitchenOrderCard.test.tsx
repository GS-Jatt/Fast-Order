import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { anOrder } from "../../test/builders";
import { aStaffMember, renderWithStore, signedInAs } from "../../test/renderWithStore";
import { KitchenOrderCard } from "./KitchenOrderCard";

describe("KitchenOrderCard cancel confirm", () => {
  it("moves focus to Keep it when Cancel order is pressed", async () => {
    const user = userEvent.setup();
    renderWithStore(<KitchenOrderCard order={anOrder({ status: "placed" })} />, { auth: signedInAs(aStaffMember) });

    await user.click(screen.getByRole("button", { name: "Cancel order" }));

    expect(screen.getByRole("button", { name: "Keep it" })).toHaveFocus();
  });

  it("returns focus to Cancel order when Keep it is pressed", async () => {
    const user = userEvent.setup();
    renderWithStore(<KitchenOrderCard order={anOrder({ status: "placed" })} />, { auth: signedInAs(aStaffMember) });

    await user.click(screen.getByRole("button", { name: "Cancel order" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));

    expect(screen.getByRole("button", { name: "Cancel order" })).toHaveFocus();
  });
});
