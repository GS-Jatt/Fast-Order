import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthResponse, User } from "./types";

export const AUTH_STORAGE_KEY = "fastorder.auth";
const LEGACY_USER_KEY = "user";

export type AuthState =
  | { token: string; user: User }
  | { token: null; user: null };

const signedOut: AuthState = { token: null, user: null };

function isSavedAuth(value: unknown): value is { token: string; user: User } {
  if (typeof value !== "object" || value === null) return false;
  const { token, user } = value as { token?: unknown; user?: unknown };
  return typeof token === "string" && token !== "" && typeof user === "object" && user !== null;
}

/** Reads the saved session; anything unreadable counts as signed out. */
function loadSavedAuth(): AuthState {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? "null");
    return isSavedAuth(saved) ? saved : signedOut;
  } catch {
    return signedOut;
  }
}

/** The pre-v1 app stored the whole user under "user"; that account no longer exists. */
export function removeLegacySession() {
  localStorage.removeItem(LEGACY_USER_KEY);
}

const authSlice = createSlice({
  name: "auth",
  initialState: loadSavedAuth,
  reducers: {
    credentialsReceived(_state, action: PayloadAction<AuthResponse>) {
      return { token: action.payload.token, user: action.payload.user };
    },
    userRefreshed(state, action: PayloadAction<User>) {
      if (state.token) state.user = action.payload;
    },
    loggedOut() {
      return signedOut;
    },
  },
});

export const { credentialsReceived, userRefreshed, loggedOut } =
  authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.user;
