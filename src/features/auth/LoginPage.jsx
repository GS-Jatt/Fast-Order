import { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { validateLogin } from "./accountRules";
import { useLoginMutation } from "./authApi";
import { selectCurrentUser, selectToken } from "./authSlice";
import { FormError } from "../../ui/FormError";
import { AuthLayout } from "./AuthLayout";
import { homePathFor, safeNextPath } from "./safeNextPath";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get("next");
  const token = useSelector(selectToken);
  const user = useSelector(selectCurrentUser);
  const next = safeNextPath(rawNext, homePathFor(user));
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(`login-${firstInvalid}`)?.focus();
      return;
    }
    try {
      await login({ email, password }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  // Signing in stores the token, which re-renders this page into a redirect.
  if (token) return <Navigate to={next} replace />;

  return (
    <AuthLayout
      title="Welcome back"
      intro={
        rawNext
          ? "Sign in to place your order."
          : "Sign in to see your bill and orders."
      }
      switchText="New here?"
      switchLabel="Create an account"
      switchTo={`/signup${rawNext ? `?next=${encodeURIComponent(next)}` : ""}`}
    >
      <form noValidate onSubmit={handleSubmit}>
        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          error={fieldErrors.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          error={fieldErrors.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <FormError role="alert">{error}</FormError>}
        <Button type="submit" $size="lg" $block disabled={isLoading}>
          {isLoading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
