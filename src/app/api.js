import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { loggedOut } from "../features/auth/authSlice";

const serverUrl = import.meta.env.VITE_SERVER_URL;
if (!serverUrl) {
  throw new Error("VITE_SERVER_URL is not set; see .env.example");
}
const API_URL = `${serverUrl.replace(/\/+$/, "")}/api/v1`;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders(headers, { getState }) {
    const token = getState().auth.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

/** A 401 while signed in means the token is dead (expired, or the user was deleted): sign out. */
async function baseQuery(args, store, extraOptions) {
  const result = await rawBaseQuery(args, store, extraOptions);
  if (result.error?.status === 401 && store.getState().auth.token) {
    store.dispatch(signOut());
  }
  return result;
}

/** Shared RTK Query slice; each feature adds its endpoints with `api.injectEndpoints`. */
export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Cart", "Orders"],
  endpoints: () => ({}),
});

/** Forgets the token and every cached response that belonged to the user. */
export function signOut() {
  return (dispatch) => {
    dispatch(loggedOut());
    dispatch(api.util.resetApiState());
  };
}

/** The server's `{ "error": "..." }` message, or a generic one for network failures. */
export function apiErrorMessage(error) {
  return error?.data?.error ?? "Something went wrong. Please try again.";
}
