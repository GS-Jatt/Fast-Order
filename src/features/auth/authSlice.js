import { createSlice } from "@reduxjs/toolkit";

export const AUTH_STORAGE_KEY = "fastorder.auth";
const LEGACY_USER_KEY = "user";
const signedOut = { token: null, user: null };

/** Reads the saved session; anything unreadable counts as signed out. */
function loadSavedAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    return saved?.token && saved?.user ? saved : signedOut;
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
    credentialsReceived(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    userRefreshed(state, action) {
      state.user = action.payload;
    },
    loggedOut() {
      return signedOut;
    },
  },
});

export const { credentialsReceived, userRefreshed, loggedOut } =
  authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectToken = (state) => state.auth.token;
export const selectCurrentUser = (state) => state.auth.user;
