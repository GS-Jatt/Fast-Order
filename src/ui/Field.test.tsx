import { render, screen } from "@testing-library/react";
import { Field } from "./Field";

describe("Field", () => {
  it("labels the control and describes it with the hint", () => {
    render(<Field id="phone" label="Phone" hint="We call if we can't find you" />);

    const input = screen.getByLabelText("Phone");
    expect(input).toHaveAccessibleDescription("We call if we can't find you");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("marks the control invalid and replaces the hint with the error", () => {
    render(<Field id="phone" label="Phone" hint="We call if we can't find you" error="Enter a phone number." />);

    const input = screen.getByLabelText("Phone");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a phone number.");
  });

  it("renders a select with its options when as is select", () => {
    render(
      <Field id="category" label="Category" as="select" defaultValue="2">
        <option value="1">Pizza</option>
        <option value="2">Burgers</option>
      </Field>,
    );

    expect(screen.getByLabelText("Category")).toHaveDisplayValue("Burgers");
  });
});
