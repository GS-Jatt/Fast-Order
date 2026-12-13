import { act, waitFor } from "@testing-library/react";
import { ORDER_ID, anOrder } from "../../test/builders";
import { FakeEventSource } from "../../test/fakeEventSource";
import { NO_REPLY, replies, stubApi } from "../../test/fakeApi";
import { aCustomer, renderHookWithStore, signedInAs } from "../../test/renderWithStore";
import { useGetOrderQuery } from "./ordersApi";
import { useOrderEvents } from "./useOrderEvents";

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal("EventSource", FakeEventSource);
});
afterEach(() => vi.unstubAllGlobals());

const ORDER_ROUTE = `GET /orders/${ORDER_ID}`;

function statusChanged(status: string, at: string) {
  return { orderId: ORDER_ID, status, deliveryName: "Asha Rao", at };
}

/** The order page's view of the order: its cached status and the live-region text. */
function useFollowedOrder() {
  const { data } = useGetOrderQuery(ORDER_ID);
  const announcement = useOrderEvents(ORDER_ID);
  return { status: data?.status, announcement };
}

async function followOrder() {
  const rendered = renderHookWithStore(useFollowedOrder, { auth: signedInAs(aCustomer) });
  await waitFor(() => expect(rendered.result.current.status).toBe("placed"));
  const source = FakeEventSource.instances.at(-1);
  if (!source) throw new Error("no stream was opened");
  return { ...rendered, source };
}

describe("useOrderEvents", () => {
  it("applies a status change to the cached order and announces it", async () => {
    stubApi({ [ORDER_ROUTE]: replies(anOrder({ status: "placed" }), NO_REPLY) });
    const { result, source } = await followOrder();

    act(() => source.emit("status_changed", statusChanged("accepted", "2026-12-13T12:01:00Z")));

    expect(result.current).toEqual({ status: "accepted", announcement: "Order status: Accepted" });
  });

  it("ends on the newer status when an older event arrives after it", async () => {
    stubApi({ [ORDER_ROUTE]: replies(anOrder({ status: "placed" }), NO_REPLY) });
    const { result, source } = await followOrder();

    act(() => source.emit("status_changed", statusChanged("preparing", "2026-12-13T12:05:00.250Z")));
    act(() => source.emit("status_changed", statusChanged("accepted", "2026-12-13T12:01:00Z")));

    expect(result.current).toEqual({ status: "preparing", announcement: "Order status: Preparing" });
  });

  it("ignores a repeat of the last event, keeping a newer status already fetched", async () => {
    stubApi({
      [ORDER_ROUTE]: replies(anOrder({ status: "placed" }), anOrder({ status: "out_for_delivery" }), NO_REPLY),
    });
    const { result, source } = await followOrder();
    act(() => source.emit("status_changed", statusChanged("preparing", "2026-12-13T12:05:00Z")));
    await waitFor(() => expect(result.current.status).toBe("out_for_delivery"));

    act(() => source.emit("status_changed", statusChanged("preparing", "2026-12-13T12:05:00Z")));

    expect(result.current.status).toBe("out_for_delivery");
  });

  it("ignores an event it can't read", async () => {
    stubApi({ [ORDER_ROUTE]: replies(anOrder({ status: "placed" }), NO_REPLY) });
    const { result, source } = await followOrder();

    act(() => source.emit("status_changed", statusChanged("eaten", "2026-12-13T12:01:00Z")));

    expect(result.current).toEqual({ status: "placed", announcement: "" });
  });
});
