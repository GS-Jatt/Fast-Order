import { Link } from "react-router-dom";
import styled from "styled-components";

const Card = styled.section`
  display: grid;
  gap: var(--space-5);
  max-width: 26rem;
  margin: var(--space-5) auto 0;
  padding: var(--space-6) var(--space-5);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-2);

  @media (min-width: 720px) {
    margin-top: var(--space-7);
    padding: var(--space-6);
  }
  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
  }
  & header p {
    margin-top: var(--space-1);
    color: var(--color-ink-muted);
  }
  & form {
    display: grid;
    gap: var(--space-4);
  }
`;

const Switch = styled.p`
  padding-top: var(--space-4);
  border-top: 1px dashed var(--color-line);
  color: var(--color-ink-muted);
  text-align: center;

  & a {
    color: var(--color-brand);
    font-weight: 700;
  }
`;

export const FormError = styled.p`
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-weight: 600;
`;

/** Shared frame for sign-in and sign-up: title, why, the form, and a link to the other one. */
export function AuthLayout({
  title,
  intro,
  children,
  switchText,
  switchLabel,
  switchTo,
}) {
  return (
    <Card aria-labelledby="auth-title">
      <header>
        <h1 id="auth-title">{title}</h1>
        <p>{intro}</p>
      </header>
      {children}
      <Switch>
        {switchText} <Link to={switchTo}>{switchLabel}</Link>
      </Switch>
    </Card>
  );
}
