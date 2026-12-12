import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { loggedOut } from "../features/auth/authSlice";

const serverUrl = import.meta.env.VITE_SERVER_URL;
if (!serverUrl) {
  throw new Error("VITE_SERVER_URL is not set; see .env.example");
}
/** Base of every API route, e.g. `https://host/api/v1`. */
export const API_URL = `${serverUrl.replace(/\/+$/, "")}/api/v1`;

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
  tagTypes: ["Cart", "Orders", "Favorites", "Kitchen", "Menu"],
  endpoints: () => ({}),
});

/** Forgets the token and every cached response that belonged to the user. */
export function signOut() {
  return (dispatch) => {
    dispatch(loggedOut());
    dispatch(api.util.resetApiState());
  };
}

// Friendlier copy for API messages people commonly hit; keyed by the API's
// exact text. Anything else is shown as the API wrote it, sentence-cased.
const FRIENDLY_API_MESSAGES = {
  "invalid email or password":
    "That email and password don't match. Try again, or create an account.",
  "an account with this email already exists":
    "There's already an account with this email. Sign in instead.",
  "cart is empty": "Your bill is empty. Add something from the menu first.",
};

/** A sentence for the person: the server's `{ "error": "..." }` message, or a generic one for network failures. */
export function apiErrorMessage(error) {
  const message = error?.data?.error;
  if (!message)
    return "Something went wrong. Check your connection and try again.";
  const friendly = FRIENDLY_API_MESSAGES[message];
  if (friendly) return friendly;
  const sentence = message.charAt(0).toUpperCase() + message.slice(1);
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}
