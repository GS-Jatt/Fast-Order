import { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import { useSignupMutation } from "./authApi";
import { selectToken } from "./authSlice";
import { AuthLayout, FormError } from "./AuthLayout";
import { safeNextPath } from "./safeNextPath";

export default function SignupPage() {
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get("next");
  const next = safeNextPath(rawNext);
  const token = useSelector(selectToken);
  const [signup, { isLoading }] = useSignupMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await signup({ name, email, password }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  if (token) return <Navigate to={next} replace />;

  return (
    <AuthLayout
      title="Create your account"
      intro={
        rawNext
          ? "One quick step, then your order goes through."
          : "Save your bill and follow your orders."
      }
      switchText="Already have an account?"
      switchLabel="Sign in"
      switchTo={`/login${rawNext ? `?next=${encodeURIComponent(next)}` : ""}`}
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="signup-name"
          label="Name"
          autoComplete="name"
          maxLength={80}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="signup-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          hint="At least 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <FormError role="alert">{error}</FormError>}
        <Button type="submit" $size="lg" $block disabled={isLoading}>
          {isLoading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
