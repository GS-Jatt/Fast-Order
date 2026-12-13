/** A signed-in account, as `UserDto` in the API's `auth/model.rs`. */
export interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "staff";
  /** A temporary account from the demo buttons, removed after a day. */
  isDemo: boolean;
}

/** `{ token, user }` from signup, login and demo sign-in. */
export interface AuthResponse {
  token: string;
  user: User;
}
