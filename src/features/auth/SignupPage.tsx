import { useState, type FormEvent } from "react";
import { useSelector } from "react-redux";
import { Navigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../../app/api";
import { Button } from "../../ui/Button";
import { Field } from "../../ui/Field";
import {
  NAME_MAX_CHARS,
  PASSWORD_MAX_CHARS,
  PASSWORD_MIN_CHARS,
  validateSignup,
  type FormErrors,
  type SignupForm,
} from "./accountRules";
import { useSignupMutation } from "./authApi";
import { selectCurrentUser, selectToken } from "./authSlice";
import { FormError } from "../../ui/FormError";
import { AuthLayout } from "./AuthLayout";
import { landingPathFor } from "./safeNextPath";

export default function SignupPage() {
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get("next");
  const token = useSelector(selectToken);
  const user = useSelector(selectCurrentUser);
  const next = landingPathFor(user, rawNext);
  const [signup, { isLoading }] = useSignupMutation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors<SignupForm>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const errors = validateSignup({ name, email, password });
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(`signup-${firstInvalid}`)?.focus();
      return;
    }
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
      <form noValidate onSubmit={handleSubmit}>
        <Field
          id="signup-name"
          label="Name"
          autoComplete="name"
          maxLength={NAME_MAX_CHARS}
          required
          error={fieldErrors.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          error={fieldErrors.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          id="signup-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_CHARS}
          required
          hint={`At least ${PASSWORD_MIN_CHARS} characters.`}
          error={fieldErrors.password}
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
