import { api } from "../../app/api";
import type { Category, MenuItem, MenuItemFields, MenuQuery, NewMenuItem } from "./types";

// A dish edit changes what the bill (price, sold out) and the saved
// favourites show, so those refetch along with the menu.
const DISH_EDIT_TAGS = ["Menu", "Cart", "Favorites"] as const;

const menuApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query<Category[], void>({
      query: () => "/categories",
    }),
    /** Live items, optionally narrowed to one category id and/or a name or ingredient search. */
    getMenu: build.query<MenuItem[], MenuQuery>({
      query: ({ category, q }) => ({
        url: "/menu",
        params: { ...(category ? { category } : {}), ...(q ? { q } : {}) },
      }),
      providesTags: ["Menu"],
    }),
    getMenuItem: build.query<MenuItem, string>({
      query: (id) => `/menu/${encodeURIComponent(id)}`,
      providesTags: ["Menu"],
    }),
    /** Staff: every live dish, sold out included. */
    getAdminMenu: build.query<MenuItem[], void>({
      query: () => "/admin/menu",
      providesTags: ["Menu"],
    }),
    createMenuItem: build.mutation<MenuItem, NewMenuItem>({
      query: (fields) => ({ url: "/admin/menu", method: "POST", body: fields }),
      invalidatesTags: DISH_EDIT_TAGS,
    }),
    /** Sends only the fields to change: `{ id, ...fields }`. */
    updateMenuItem: build.mutation<MenuItem, MenuItemFields & { id: number }>({
      query: ({ id, ...fields }) => ({
        url: `/admin/menu/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: fields,
      }),
      invalidatesTags: DISH_EDIT_TAGS,
    }),
    /** Removes a dish from the menu; past orders still name it. */
    archiveMenuItem: build.mutation<void, number>({
      query: (id) => ({
        url: `/admin/menu/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: DISH_EDIT_TAGS,
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetMenuQuery,
  useGetMenuItemQuery,
  useGetAdminMenuQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useArchiveMenuItemMutation,
} = menuApi;
export { menuApi };
