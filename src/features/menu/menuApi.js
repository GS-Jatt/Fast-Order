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
    }),
    getMenuItem: build.query({
      query: (id) => `/menu/${encodeURIComponent(id)}`,
    }),
  }),
});

export const { useGetCategoriesQuery, useGetMenuQuery, useGetMenuItemQuery } = menuApi;
