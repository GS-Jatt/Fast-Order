import type {
  ChangeEventHandler,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import styled from "styled-components";

const Wrap = styled.div`
  display: grid;
  align-content: start;
  gap: var(--space-1);

  & label {
    font-weight: 650;
  }
  & input,
  & textarea,
  & select {
    width: 100%;
    min-height: 48px;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-line-strong);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    line-height: 1.4;
  }
  & textarea {
    resize: vertical;
  }
  & input:focus-visible,
  & textarea:focus-visible,
  & select:focus-visible {
    outline-offset: 0;
    border-color: var(--color-focus);
  }
  & [aria-invalid="true"] {
    border-color: var(--color-danger);
  }
  & small {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
  & small[data-error] {
    color: var(--color-danger);
    font-weight: 600;
  }
`;

/**
 * Label above a control, with a hint under it. When `error` is set the control
 * is marked invalid and the error replaces the hint. `as="textarea"` for
 * multi-line input, `as="select"` with `<option>` children for a choice.
 */
type ControlElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type ControlAttributes = Omit<
  InputHTMLAttributes<HTMLInputElement> &
    TextareaHTMLAttributes<HTMLTextAreaElement> &
    SelectHTMLAttributes<HTMLSelectElement>,
  "id" | "onChange"
>;

interface FieldProps extends ControlAttributes {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  as?: "input" | "textarea" | "select";
  onChange?: ChangeEventHandler<ControlElement>;
}

export function Field({
  id,
  label,
  hint,
  error,
  as = "input",
  ...controlProps
}: FieldProps) {
  const Control = as;
  const message = error || hint;
  const messageId = message ? `${id}-message` : undefined;
  return (
    <Wrap>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-describedby={messageId}
        aria-invalid={error ? true : undefined}
        {...controlProps}
      />
      {message && (
        <small id={messageId} data-error={error ? "" : undefined}>
          {message}
        </small>
      )}
    </Wrap>
  );
}
