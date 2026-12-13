import { render, screen } from "@testing-library/react";
import { StatusTimeline } from "./StatusTimeline";

function stepTexts() {
  return screen.getAllByRole("listitem").map((step) => step.textContent);
}

describe("StatusTimeline", () => {
  it("marks the steps before the current one done", () => {
    render(<StatusTimeline status="preparing" />);

    expect(stepTexts()).toEqual(["Placed (done)", "Accepted (done)", "Preparing", "Out for delivery", "Delivered"]);
  });

  it("marks the current step with aria-current", () => {
    render(<StatusTimeline status="preparing" />);

    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Preparing");
  });

  it("marks nothing done for a new order", () => {
    render(<StatusTimeline status="placed" />);

    expect(stepTexts()).toEqual(["Placed", "Accepted", "Preparing", "Out for delivery", "Delivered"]);
  });

  it("marks every earlier step done and delivered current once delivered", () => {
    render(<StatusTimeline status="delivered" />);

    expect(stepTexts()).toEqual([
      "Placed (done)",
      "Accepted (done)",
      "Preparing (done)",
      "Out for delivery (done)",
      "Delivered",
    ]);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Delivered");
  });
});
