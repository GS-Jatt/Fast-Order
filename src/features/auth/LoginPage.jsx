import { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { useLoginMutation } from "./authApi";
import { selectToken } from "./authSlice";
import { AuthLayout, FormError } from "./AuthLayout";
import { safeNextPath } from "./safeNextPath";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get("next");
  const next = safeNextPath(rawNext);
  const token = useSelector(selectToken);
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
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
      <form onSubmit={handleSubmit}>
        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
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
