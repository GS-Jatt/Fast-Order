import { useState } from "react";
import styled from "styled-components";
import { LuChefHat, LuShoppingBag } from "react-icons/lu";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { FormError } from "../../ui/FormError";
import { useDemoSignInMutation } from "./authApi";
import type { User } from "./types";

const Wrap = styled.section`
  display: grid;
  gap: var(--space-3);

  & h2 {
    font-size: var(--text-md);
    font-weight: 700;
  }
  & p {
    color: var(--color-ink-muted);
    font-size: var(--text-sm);
  }
`;

// Stacked at every width: side by side, the labels would widen the card.
const Row = styled.div`
  display: grid;
  gap: var(--space-2);
`;

/**
 * Signs the visitor in as a temporary demo customer or kitchen staff member.
 * The page that renders this redirects once the token lands.
 */
export function DemoButtons() {
  const [demoSignIn, { isLoading, originalArgs }] = useDemoSignInMutation();
  const [error, setError] = useState<string | null>(null);

  async function tryAs(role: User["role"]) {
    setError(null);
    try {
      await demoSignIn({ role }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  const busyRole = isLoading ? originalArgs?.role : null;
  return (
    <Wrap aria-labelledby="demo-title">
      <div>
        <h2 id="demo-title">Just looking?</h2>
        <p>Try it without an account. Demo accounts are removed after a day.</p>
      </div>
      <Row>
        <Button
          type="button"
          $variant="ghost"
          disabled={isLoading}
          onClick={() => tryAs("customer")}
        >
          <LuShoppingBag size={18} aria-hidden />
          {busyRole === "customer" ? "Opening…" : "Try as a customer"}
        </Button>
        <Button
          type="button"
          $variant="ghost"
          disabled={isLoading}
          onClick={() => tryAs("staff")}
        >
          <LuChefHat size={18} aria-hidden />
          {busyRole === "staff" ? "Opening…" : "Try the kitchen"}
        </Button>
      </Row>
      {error && <FormError role="alert">{error}</FormError>}
    </Wrap>
  );
}
