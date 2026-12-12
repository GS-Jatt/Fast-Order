import { api } from "../../app/api";
import { credentialsReceived, userRefreshed } from "./authSlice";

async function storeCredentials(_arg, { dispatch, queryFulfilled }) {
  try {
    const { data } = await queryFulfilled;
    dispatch(credentialsReceived(data));
  } catch {
    // The calling form shows the error from the mutation result.
  }
}

const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation({
      query: ({ email, password }) => ({
        url: "/auth/login",
        method: "POST",
        body: { email, password },
      }),
      onQueryStarted: storeCredentials,
    }),
    signup: build.mutation({
      query: ({ name, email, password }) => ({
        url: "/auth/signup",
        method: "POST",
        body: { name, email, password },
      }),
      onQueryStarted: storeCredentials,
    }),
    /** A temporary demo account; `role` is "customer" or "staff". */
    demoSignIn: build.mutation({
      query: ({ role }) => ({
        url: "/auth/demo",
        method: "POST",
        body: { role },
      }),
      onQueryStarted: storeCredentials,
    }),
    me: build.query({
      query: () => "/auth/me",
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userRefreshed(data));
        } catch {
          // A 401 already signed the user out in the base query.
        }
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useDemoSignInMutation,
  useMeQuery,
} = authApi;
