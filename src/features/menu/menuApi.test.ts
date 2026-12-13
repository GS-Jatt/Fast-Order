import { makeStore } from "../../app/store";
import { aCart, aCartLine, aMenuItem } from "../../test/builders";
import { stubApi } from "../../test/fakeApi";
import { aStaffMember, signedInAs } from "../../test/renderWithStore";
import { cartApi } from "../cart/cartApi";
import { favoritesApi } from "../favorites/favoritesApi";
import { menuApi } from "./menuApi";

afterEach(() => vi.unstubAllGlobals());

describe("menu admin mutations", () => {
  it("refetch an open bill, which carries the dish's price and sold-out flag", async () => {
    const { requestsTo } = stubApi({
      "GET /cart": aCart([aCartLine()], 24900),
      "PATCH /admin/menu/7": aMenuItem({ soldOut: true }),
    });
    const store = makeStore(signedInAs(aStaffMember));
    const bill = store.dispatch(cartApi.endpoints.getCart.initiate());
    await bill;

    await store.dispatch(menuApi.endpoints.updateMenuItem.initiate({ id: 7, soldOut: true }));

    await vi.waitFor(() => expect(requestsTo("GET /cart")).toBe(2));
    bill.unsubscribe();
  });

  it("refetch open favourites, which carry the dish", async () => {
    const { requestsTo } = stubApi({
      "GET /favorites": [aMenuItem()],
      "PATCH /admin/menu/7": aMenuItem({ name: "Margherita classica" }),
    });
    const store = makeStore(signedInAs(aStaffMember));
    const favorites = store.dispatch(favoritesApi.endpoints.getFavorites.initiate());
    await favorites;

    await store.dispatch(menuApi.endpoints.updateMenuItem.initiate({ id: 7, name: "Margherita classica" }));

    await vi.waitFor(() => expect(requestsTo("GET /favorites")).toBe(2));
    favorites.unsubscribe();
  });
});
