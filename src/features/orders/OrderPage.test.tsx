import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import { ORDER_ID, anOrder } from "../../test/builders";
import { FakeEventSource } from "../../test/fakeEventSource";
import { stubApi } from "../../test/fakeApi";
import { aCustomer, renderWithStore, signedInAs } from "../../test/renderWithStore";
import OrderPage from "./OrderPage";

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal("EventSource", FakeEventSource);
});
afterEach(() => vi.unstubAllGlobals());

function renderOrderPage() {
  return renderWithStore(
    <Routes>
      <Route path="/orders/:id" element={<OrderPage />} />
    </Routes>,
    { auth: signedInAs(aCustomer), route: `/orders/${ORDER_ID}` },
  );
}

describe("OrderPage", () => {
  it("follows an order that is still on its way", async () => {
    stubApi({ [`GET /orders/${ORDER_ID}`]: anOrder({ status: "preparing" }) });

    renderOrderPage();
    await screen.findByRole("heading", { name: "Order #8F6A1C2E" });

    expect(FakeEventSource.instances.map((source) => source.readyState)).toEqual([FakeEventSource.CONNECTING]);
  });

  it.each(["delivered", "cancelled"] as const)("opens no live stream for a %s order", async (status) => {
    stubApi({ [`GET /orders/${ORDER_ID}`]: anOrder({ status }) });

    renderOrderPage();
    await screen.findByRole("heading", { name: "Order #8F6A1C2E" });

    expect(FakeEventSource.instances).toHaveLength(0);
  });

  it("shows the cancelled line instead of the timeline", async () => {
    stubApi({ [`GET /orders/${ORDER_ID}`]: anOrder({ status: "cancelled" }) });

    renderOrderPage();

    expect(await screen.findByText("This order was cancelled by the restaurant.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Order progress" })).not.toBeInTheDocument();
  });

  it("shows the timeline for an order on its way", async () => {
    stubApi({ [`GET /orders/${ORDER_ID}`]: anOrder({ status: "preparing" }) });

    renderOrderPage();

    expect(await screen.findByRole("list", { name: "Order progress" })).toBeInTheDocument();
    expect(screen.queryByText("This order was cancelled by the restaurant.")).not.toBeInTheDocument();
  });
});
