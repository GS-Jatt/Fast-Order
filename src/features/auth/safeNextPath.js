/** Only same-site paths may be used as a post-login redirect. */
export function safeNextPath(next) {
  const isLocal =
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\");
  return isLocal ? next : "/";
}

export function loginPathFor(location) {
  return `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
}
