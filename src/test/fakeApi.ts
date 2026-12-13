/** Marks a reply that never arrives, e.g. a refetch still on its way. */
export const NO_REPLY = Symbol("no reply");

class Replies {
  constructor(readonly bodies: unknown[]) {}
}

/** Answers a route with each body in turn, then repeats the last one. */
export function replies(...bodies: unknown[]) {
  return new Replies(bodies);
}

class ErrorReply {
  constructor(
    readonly status: number,
    readonly message: string,
  ) {}
}

/** Answers with an HTTP error carrying the API's `{ "error": message }` body. */
export function failsWith(status: number, message: string) {
  return new ErrorReply(status, message);
}

/**
 * Replaces `fetch` with canned JSON per `"METHOD /path"` (the path after
 * `/api/v1`, without the query string). A body of `undefined` answers 204;
 * `failsWith(status, message)` answers an error.
 * Unknown routes answer 501 so a missing stub shows up as an error state.
 */
export function stubApi(routes: Record<string, unknown>) {
  const calls = new Map<string, number>();

  function bodyFor(route: string) {
    const stubbed = routes[route];
    if (!(stubbed instanceof Replies)) return stubbed;
    const call = calls.get(route) ?? 0;
    return stubbed.bodies[Math.min(call, stubbed.bodies.length - 1)];
  }

  const fetchMock = vi.fn(async (request: Request) => {
    const route = `${request.method} ${new URL(request.url).pathname.replace(/^\/api\/v1/, "")}`;
    if (!(route in routes)) {
      return Response.json({ error: `no stub for ${route}` }, { status: 501 });
    }
    const body = bodyFor(route);
    calls.set(route, (calls.get(route) ?? 0) + 1);
    if (body === NO_REPLY) return new Promise<Response>(() => {});
    if (body instanceof ErrorReply) {
      return Response.json({ error: body.message }, { status: body.status });
    }
    return body === undefined ? new Response(null, { status: 204 }) : Response.json(body);
  });
  vi.stubGlobal("fetch", fetchMock);

  /** How many requests reached `route` so far. */
  return { requestsTo: (route: string) => calls.get(route) ?? 0 };
}
