/** Where a user lands after signing in when no page asked for them: staff go to the kitchen. */
export function homePathFor(user) {
  return user?.role === "staff" ? "/kitchen" : "/";
}

/** Only same-site paths may be used as a post-login redirect; anything else gets `fallback`. */
export function safeNextPath(next, fallback = "/") {
  const isLocal =
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\");
  return isLocal ? next : fallback;
}

export function loginPathFor(location) {
  return `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
}
