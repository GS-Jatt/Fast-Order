import { makeStore } from "../../app/store";
import { ORDER_ID, anOrder } from "../../test/builders";
import { failsWith, stubApi } from "../../test/fakeApi";
import { aStaffMember, signedInAs } from "../../test/renderWithStore";
import { kitchenApi } from "./kitchenApi";

afterEach(() => vi.unstubAllGlobals());

const BOARD = "GET /admin/orders";
const MOVE = `PATCH /admin/orders/${ORDER_ID}/status`;

async function openBoard() {
  const store = makeStore(signedInAs(aStaffMember));
  const board = store.dispatch(kitchenApi.endpoints.getKitchenOrders.initiate());
  await board;
  return { store, board };
}

describe("updateOrderStatus", () => {
  it("updates the card on the board in place", async () => {
    stubApi({ [BOARD]: [anOrder({ status: "placed" })], [MOVE]: anOrder({ status: "accepted" }) });
    const { store, board } = await openBoard();

    await store.dispatch(kitchenApi.endpoints.updateOrderStatus.initiate({ id: ORDER_ID, status: "accepted" }));

    const shown = kitchenApi.endpoints.getKitchenOrders.select()(store.getState()).data;
    expect(shown?.map((order) => order.status)).toEqual(["accepted"]);
    board.unsubscribe();
  });

  it("reloads the board when someone else moved the order first", async () => {
    const { requestsTo } = stubApi({
      [BOARD]: [anOrder({ status: "placed" })],
      [MOVE]: failsWith(409, "order is accepted, so it can't become accepted"),
    });
    const { store, board } = await openBoard();

    await store.dispatch(kitchenApi.endpoints.updateOrderStatus.initiate({ id: ORDER_ID, status: "accepted" }));

    await vi.waitFor(() => expect(requestsTo(BOARD)).toBe(2));
    board.unsubscribe();
  });

  it("reloads the board when the order is gone, so its stale card leaves", async () => {
    const { requestsTo } = stubApi({
      [BOARD]: [anOrder({ status: "placed" })],
      [MOVE]: failsWith(404, "not found"),
    });
    const { store, board } = await openBoard();

    await store.dispatch(kitchenApi.endpoints.updateOrderStatus.initiate({ id: ORDER_ID, status: "accepted" }));

    await vi.waitFor(() => expect(requestsTo(BOARD)).toBe(2));
    board.unsubscribe();
  });
});
