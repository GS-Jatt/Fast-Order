import type { Dispatch } from "@reduxjs/toolkit";
import { api } from "../../app/api";
import type { LoginForm, SignupForm } from "./accountRules";
import type { AuthResponse, User } from "./types";
import { credentialsReceived, userRefreshed } from "./authSlice";

async function storeCredentials(
  _arg: unknown,
  {
    dispatch,
    queryFulfilled,
  }: { dispatch: Dispatch; queryFulfilled: Promise<{ data: AuthResponse }> },
) {
  try {
    const { data } = await queryFulfilled;
    dispatch(credentialsReceived(data));
  } catch {
    // The calling form shows the error from the mutation result.
  }
}

const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginForm>({
      query: ({ email, password }) => ({
        url: "/auth/login",
        method: "POST",
        body: { email, password },
      }),
      onQueryStarted: storeCredentials,
    }),
    signup: build.mutation<AuthResponse, SignupForm>({
      query: ({ name, email, password }) => ({
        url: "/auth/signup",
        method: "POST",
        body: { name, email, password },
      }),
      onQueryStarted: storeCredentials,
    }),
    /** A temporary demo account; `role` is "customer" or "staff". */
    demoSignIn: build.mutation<AuthResponse, { role: User["role"] }>({
      query: ({ role }) => ({
        url: "/auth/demo",
        method: "POST",
        body: { role },
      }),
      onQueryStarted: storeCredentials,
    }),
    me: build.query<User, void>({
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
