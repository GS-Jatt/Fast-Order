import { api } from "../../app/api";

const menuApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCategories: build.query({
      query: () => "/categories",
    }),
    /** Live items, optionally narrowed to one category id and/or a name or ingredient search. */
    getMenu: build.query({
      query: ({ category, q } = {}) => ({
        url: "/menu",
        params: { ...(category && { category }), ...(q && { q }) },
      }),
      providesTags: ["Menu"],
    }),
    getMenuItem: build.query({
      query: (id) => `/menu/${encodeURIComponent(id)}`,
      providesTags: ["Menu"],
    }),
    /** Staff: every live dish, sold out included. */
    getAdminMenu: build.query({
      query: () => "/admin/menu",
      providesTags: ["Menu"],
    }),
    createMenuItem: build.mutation({
      query: (fields) => ({ url: "/admin/menu", method: "POST", body: fields }),
      invalidatesTags: ["Menu"],
    }),
    /** Sends only the fields to change: `{ id, ...fields }`. */
    updateMenuItem: build.mutation({
      query: ({ id, ...fields }) => ({
        url: `/admin/menu/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: fields,
      }),
      invalidatesTags: ["Menu"],
    }),
    /** Removes a dish from the menu; past orders still name it. */
    archiveMenuItem: build.mutation({
      query: (id) => ({
        url: `/admin/menu/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Menu"],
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
