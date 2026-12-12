import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";
import {
  AUTH_STORAGE_KEY,
  authReducer,
  removeLegacySession,
} from "../features/auth/authSlice";

removeLegacySession();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

let savedAuth = store.getState().auth;
store.subscribe(() => {
  const auth = store.getState().auth;
  if (auth === savedAuth) return;
  savedAuth = auth;
  if (auth.token) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  else localStorage.removeItem(AUTH_STORAGE_KEY);
});
