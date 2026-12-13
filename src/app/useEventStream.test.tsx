import { act } from "@testing-library/react";
import { FakeEventSource } from "../test/fakeEventSource";
import { aStaffMember, renderHookWithStore, signedInAs } from "../test/renderWithStore";
import { loggedOut } from "../features/auth/authSlice";
import { useEventStream } from "./useEventStream";

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal("EventSource", FakeEventSource);
});
afterEach(() => vi.unstubAllGlobals());

function listen(path: string | null = "/admin/events", signedIn = true) {
  const onEvent = vi.fn();
  const onResync = vi.fn();
  const rendered = renderHookWithStore(
    ({ streamPath }: { streamPath: string | null }) => useEventStream(streamPath, { onEvent, onResync }),
    { auth: signedIn ? signedInAs(aStaffMember) : undefined, initialProps: { streamPath: path } },
  );
  return { onEvent, onResync, ...rendered };
}

const source = () => {
  const latest = FakeEventSource.instances.at(-1);
  if (!latest) throw new Error("no stream was opened");
  return latest;
};

describe("useEventStream", () => {
  it("opens the stream with the token in the URL", () => {
    listen();

    expect(source().url).toBe(`http://api.test/api/v1/admin/events?token=token-for-${aStaffMember.id}`);
  });

  it("opens nothing when signed out or without a path", () => {
    listen("/admin/events", false);
    listen(null);

    expect(FakeEventSource.instances).toHaveLength(0);
  });

  it("hands each event's parsed data to onEvent", () => {
    const { onEvent } = listen();

    act(() => source().emit("status_changed", { orderId: "a1", status: "accepted" }));

    expect(onEvent).toHaveBeenCalledWith("status_changed", { orderId: "a1", status: "accepted" });
  });

  it("resyncs once the stream first opens, to catch changes made while it connected", () => {
    const { onResync } = listen();

    act(() => source().open());

    expect(onResync).toHaveBeenCalledTimes(1);
  });

  it("resyncs after the browser reconnects", () => {
    const { onResync } = listen();
    act(() => source().open());

    act(() => source().fail("reconnecting"));
    act(() => source().open());

    expect(onResync).toHaveBeenCalledTimes(2);
  });

  it("resyncs when the browser gives up reconnecting, so a dead token reaches sign-out", () => {
    const { onResync } = listen();

    act(() => source().fail("closed"));

    expect(onResync).toHaveBeenCalledTimes(1);
  });

  it("resyncs when the server says the stream fell behind", () => {
    const { onResync } = listen();

    act(() => source().emit("resync", {}));

    expect(onResync).toHaveBeenCalledTimes(1);
  });

  it("closes the stream on sign-out and on unmount", () => {
    const { store, unmount } = listen();
    const first = source();
    act(() => {
      store.dispatch(loggedOut());
    });
    expect(first.readyState).toBe(FakeEventSource.CLOSED);

    const { unmount: unmountSecond } = listen();
    const second = source();
    unmountSecond();
    unmount();

    expect(second.readyState).toBe(FakeEventSource.CLOSED);
  });
});
