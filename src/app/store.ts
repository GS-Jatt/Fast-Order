import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";
import {
  AUTH_STORAGE_KEY,
  authReducer,
  removeLegacySession,
  type AuthState,
} from "../features/auth/authSlice";

/** A store with the app's reducers; tests pass their own signed-in state. */
export function makeStore(auth?: AuthState) {
  return configureStore({
    reducer: {
      auth: authReducer,
      [api.reducerPath]: api.reducer,
    },
    middleware: (getDefault) => getDefault().concat(api.middleware),
    preloadedState: auth ? { auth } : undefined,
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

removeLegacySession();

export const store = makeStore();

let savedAuth = store.getState().auth;
store.subscribe(() => {
  const auth = store.getState().auth;
  if (auth === savedAuth) return;
  savedAuth = auth;
  if (auth.token) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  else localStorage.removeItem(AUTH_STORAGE_KEY);
});
