import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render, renderHook } from "@testing-library/react";
import { makeStore } from "../app/store";
import type { AuthState } from "../features/auth/authSlice";
import type { User } from "../features/auth/types";

export const aCustomer: User = {
  id: "8f6a1c2e-0000-4000-8000-000000000001",
  name: "Asha Rao",
  email: "asha@example.com",
  role: "customer",
  isDemo: false,
};

export const aStaffMember: User = { ...aCustomer, id: "8f6a1c2e-0000-4000-8000-000000000002", name: "Chef", role: "staff" };

export function signedInAs(user: User): AuthState {
  return { token: `token-for-${user.id}`, user };
}

const signedOut: AuthState = { token: null, user: null };

interface Options {
  auth?: AuthState;
  route?: string;
}

/** Renders `ui` inside a fresh store and a memory router at `route`. */
export function renderWithStore(ui: ReactElement, { auth = signedOut, route = "/" }: Options = {}) {
  const store = makeStore(auth);
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>,
  );
  return { store, ...result };
}

/** Runs a hook inside a fresh store. */
export function renderHookWithStore<Result, Props>(
  hook: (props: Props) => Result,
  { auth = signedOut, initialProps }: { auth?: AuthState; initialProps?: Props } = {},
) {
  const store = makeStore(auth);
  const result = renderHook(hook, {
    initialProps,
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
  return { store, ...result };
}
