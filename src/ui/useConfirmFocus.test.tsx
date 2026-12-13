import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useConfirmFocus } from "./useConfirmFocus";

/** The two buttons are different elements, as in the real confirms, so the focused one unmounts. */
function RemoveWithConfirm() {
  const [confirming, setConfirming] = useState(false);
  const { keepRef, triggerRef } = useConfirmFocus(confirming);
  return confirming ? (
    <button key="keep" ref={keepRef} onClick={() => setConfirming(false)}>
      Keep it
    </button>
  ) : (
    <button key="remove" ref={triggerRef} onClick={() => setConfirming(true)}>
      Remove
    </button>
  );
}

describe("useConfirmFocus", () => {
  it("moves focus to the safe choice when the confirm opens", async () => {
    const user = userEvent.setup();
    render(<RemoveWithConfirm />);

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(screen.getByRole("button", { name: "Keep it" })).toHaveFocus();
  });

  it("returns focus to the trigger when the confirm is dismissed", async () => {
    const user = userEvent.setup();
    render(<RemoveWithConfirm />);

    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));

    expect(screen.getByRole("button", { name: "Remove" })).toHaveFocus();
  });

  it("leaves focus alone on first render", () => {
    render(<RemoveWithConfirm />);

    expect(document.body).toHaveFocus();
  });
});
