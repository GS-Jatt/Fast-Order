/** One bill line priced from the live menu, as `CartLineDto` in the API's `cart/model.rs`. */
export interface CartLine {
  menuItemId: number;
  name: string;
  imageUrl: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
  soldOut: boolean;
}

/** The signed-in user's bill, as `CartDto`. */
export interface Cart {
  items: CartLine[];
  totalPaise: number;
}

/** What `PUT /cart` takes per line (`CartEntry`): never a price. */
export interface CartEntry {
  menuItemId: number;
  quantity: number;
}
