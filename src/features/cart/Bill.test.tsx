import { screen } from "@testing-library/react";
import { aCart, aCartLine } from "../../test/builders";
import { stubApi } from "../../test/fakeApi";
import { aCustomer, renderWithStore, signedInAs } from "../../test/renderWithStore";
import { Bill } from "./Bill";

afterEach(() => vi.unstubAllGlobals());

const twoLines = aCart(
  [
    aCartLine({ menuItemId: 7, name: "Margherita", unitPricePaise: 24900, quantity: 2, lineTotalPaise: 49800 }),
    aCartLine({ menuItemId: 9, name: "Masala fries", unitPricePaise: 9950, quantity: 3, lineTotalPaise: 29850 }),
  ],
  79650,
);

function renderBill() {
  return renderWithStore(<Bill />, { auth: signedInAs(aCustomer) });
}

describe("Bill", () => {
  it("counts every unit on the bill, not the lines", async () => {
    stubApi({ "GET /cart": twoLines });

    renderBill();

    expect(await screen.findByText("5 items")).toBeInTheDocument();
  });

  it("says 1 item for a single unit", async () => {
    stubApi({ "GET /cart": aCart([aCartLine({ quantity: 1 })], 24900) });

    renderBill();

    expect(await screen.findByText("1 item")).toBeInTheDocument();
  });

  it("shows each line total as the API priced it", async () => {
    stubApi({ "GET /cart": twoLines });

    renderBill();

    expect(await screen.findByText("₹498")).toBeInTheDocument();
    expect(screen.getByText("₹298.50")).toBeInTheDocument();
  });

  it("shows the API's total on the checkout button", async () => {
    stubApi({ "GET /cart": twoLines });

    renderBill();

    expect(await screen.findByRole("button", { name: "Checkout · ₹796.50" })).toBeInTheDocument();
  });
});
