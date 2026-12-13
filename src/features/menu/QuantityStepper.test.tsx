import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { aCart, aCartLine, aMenuItem } from "../../test/builders";
import { NO_REPLY, failsWith, stubApi } from "../../test/fakeApi";
import { aCustomer, renderWithStore, signedInAs } from "../../test/renderWithStore";
import { QuantityStepper } from "./QuantityStepper";

afterEach(() => vi.unstubAllGlobals());

const oneMargherita = aCart([aCartLine({ menuItemId: 7, name: "Margherita", quantity: 1 })], 24900);

describe("QuantityStepper focus", () => {
  it("moves focus to One more when Add turns into the stepper", async () => {
    stubApi({ "GET /cart": aCart([], 0), "PUT /cart": oneMargherita });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Add Margherita" }));

    expect(await screen.findByRole("button", { name: "One more Margherita" })).toHaveFocus();
  });

  it("moves focus to Add when the last one is removed", async () => {
    stubApi({ "GET /cart": oneMargherita, "PUT /cart": aCart([], 0) });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Remove Margherita" }));

    expect(await screen.findByRole("button", { name: "Add Margherita" })).toHaveFocus();
  });

  it("leaves focus alone when the dish is already on the bill at first render", async () => {
    stubApi({ "GET /cart": oneMargherita });
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    expect(await screen.findByRole("button", { name: "One more Margherita" })).not.toHaveFocus();
  });
});

describe("QuantityStepper add loading state", () => {
  it("shows the dish as being added until the server answers", async () => {
    stubApi({ "GET /cart": aCart([], 0), "PUT /cart": NO_REPLY });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Add Margherita" }));

    const adding = await screen.findByRole("button", { name: "Adding Margherita" });
    expect(adding).toHaveAttribute("aria-busy", "true");
    expect(adding).toHaveAttribute("aria-disabled", "true");
    expect(adding).toHaveFocus();
  });

  it("sends one request when Add is pressed again while adding", async () => {
    const api = stubApi({ "GET /cart": aCart([], 0), "PUT /cart": NO_REPLY });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Add Margherita" }));
    await user.click(await screen.findByRole("button", { name: "Adding Margherita" }));

    expect(api.requestsTo("PUT /cart")).toBe(1);
  });

  it("goes back to Add when adding fails", async () => {
    stubApi({ "GET /cart": aCart([], 0), "PUT /cart": failsWith(500, "Kitchen is offline") });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Add Margherita" }));

    const add = await screen.findByRole("button", { name: "Add Margherita" });
    expect(add).not.toHaveAttribute("aria-busy");
  });

  it("does not show adding while the last one is being removed", async () => {
    stubApi({ "GET /cart": oneMargherita, "PUT /cart": NO_REPLY });
    const user = userEvent.setup();
    renderWithStore(<QuantityStepper item={aMenuItem()} />, { auth: signedInAs(aCustomer) });

    await user.click(await screen.findByRole("button", { name: "Remove Margherita" }));

    expect(await screen.findByRole("button", { name: "Add Margherita" })).not.toHaveAttribute(
      "aria-busy",
    );
  });
});
