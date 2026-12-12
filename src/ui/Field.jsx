import styled from "styled-components";

const Wrap = styled.div`
  display: grid;
  gap: var(--space-1);

  & label {
    font-weight: 650;
  }
  & input,
  & textarea {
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
  & textarea:focus-visible {
    outline-offset: 0;
    border-color: var(--color-focus);
  }
  & input:user-invalid,
  & textarea:user-invalid {
    border-color: var(--color-danger);
  }
  & small {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
  & input:user-invalid ~ small,
  & textarea:user-invalid ~ small {
    color: var(--color-danger);
  }
`;

/**
 * Label above a control, with an optional hint under it that turns red once
 * the browser's constraint check fails. `as="textarea"` for multi-line input.
 */
export function Field({
  id,
  label,
  hint,
  as = "input",
  ...controlProps
}) {
  const Control = as;
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <Wrap>
      <label htmlFor={id}>{label}</label>
      <Control id={id} aria-describedby={hintId} {...controlProps} />
      {hint && <small id={hintId}>{hint}</small>}
    </Wrap>
  );
}
