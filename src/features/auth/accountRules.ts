// Mirrors SignupRequest::validate in the API (fast_food_server,
// src/features/auth/model.rs) so mistakes show beside the field before a
// round trip. The API stays the authority; change both together.
export const NAME_MAX_CHARS = 80;
export const EMAIL_MAX_CHARS = 254;
export const PASSWORD_MIN_CHARS = 8;
export const PASSWORD_MAX_CHARS = 128;

export interface LoginForm {
  email: string;
  password: string;
}
export interface SignupForm extends LoginForm {
  name: string;
}
/** Field name → message; a field with no entry is fine. */
export type FormErrors<Form> = Partial<Record<keyof Form, string>>;

function emailError(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Enter your email address.";
  const at = trimmed.indexOf("@");
  if (
    at < 1 ||
    at === trimmed.length - 1 ||
    [...trimmed].length > EMAIL_MAX_CHARS
  )
    return "Enter an email address like name@example.com.";
  return null;
}

/** Field name → message for sign-in; empty when the form can be sent. */
export function validateLogin({
  email,
  password,
}: LoginForm): FormErrors<LoginForm> {
  const errors: FormErrors<LoginForm> = {};
  const emailMessage = emailError(email);
  if (emailMessage) errors.email = emailMessage;
  if (!password) errors.password = "Enter your password.";
  return errors;
}

/** Field name → message for sign-up; empty when the form can be sent. */
export function validateSignup({
  name,
  email,
  password,
}: SignupForm): FormErrors<SignupForm> {
  const errors: FormErrors<SignupForm> = {};
  const trimmedName = name.trim();
  if (!trimmedName) errors.name = "Enter your name.";
  else if ([...trimmedName].length > NAME_MAX_CHARS)
    errors.name = `Keep your name under ${NAME_MAX_CHARS + 1} characters.`;
  const emailMessage = emailError(email);
  if (emailMessage) errors.email = emailMessage;
  const passwordChars = [...password].length;
  if (passwordChars < PASSWORD_MIN_CHARS)
    errors.password = `Use at least ${PASSWORD_MIN_CHARS} characters.`;
  else if (passwordChars > PASSWORD_MAX_CHARS)
    errors.password = `Use at most ${PASSWORD_MAX_CHARS} characters.`;
  return errors;
}
