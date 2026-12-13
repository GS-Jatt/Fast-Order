/** A menu section, as `CategoryDto` in the API's `menu/model.rs`. */
export interface Category {
  id: number;
  name: string;
  sortOrder: number;
}

/** A dish, as `MenuItemDto` in the API's `menu/model.rs`. */
export interface MenuItem {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  pricePaise: number;
  imageUrl: string;
  ingredients: string[];
  isVeg: boolean;
  soldOut: boolean;
}

/** A staff edit to a dish (`MenuItemFields`); absent fields stay as they are. */
export type MenuItemFields = Partial<Omit<MenuItem, "id">>;

/** A new dish: the fields the API requires on create, plus any optional ones. */
export type NewMenuItem = Pick<
  MenuItem,
  "categoryId" | "name" | "pricePaise" | "imageUrl" | "isVeg"
> &
  MenuItemFields;

/** `GET /menu` filters (`MenuQuery`); both optional. */
export interface MenuQuery {
  category?: number;
  q?: string;
}
