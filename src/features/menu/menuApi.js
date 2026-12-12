import { api } from "../../app/api";

const menuApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMenu: build.query({
      query: ({ q } = {}) => ({ url: "/menu", params: q ? { q } : undefined }),
    }),
  }),
});

export const { useGetMenuQuery } = menuApi;
