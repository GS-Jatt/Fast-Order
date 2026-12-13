import type { User } from "./types";

/** Where a user lands after signing in when no page asked for them: staff go to the kitchen. */
export function homePathFor(user: User | null): string {
  return user?.role === "staff" ? "/kitchen" : "/";
}

/** Only same-site paths may be used as a post-login redirect; anything else gets `fallback`. */
export function safeNextPath(next: string | null, fallback = "/"): string {
  const isLocal =
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\");
  return isLocal ? next : fallback;
}

/**
 * Where to go after signing in. Staff skip the shopping pages a customer
 * link asked for (the menu, the bill, checkout) and land on the kitchen;
 * they still follow a link to a kitchen page or an order.
 */
export function landingPathFor(user: User | null, next: string | null): string {
  const path = safeNextPath(next, homePathFor(user));
  const staffPage = path.startsWith("/kitchen") || path.startsWith("/orders/");
  return user?.role === "staff" && !staffPage ? "/kitchen" : path;
}

export function loginPathFor(location: { pathname: string; search: string }): string {
  return `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
}
