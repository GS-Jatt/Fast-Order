// Mirrors PlaceOrderRequest::validate in the API (fast_food_server,
// src/features/orders/model.rs) so mistakes show beside the field before a
// round trip. The API stays the authority; change both together.
import type { FormErrors } from "../auth/accountRules";

export const NAME_MAX_CHARS = 80;
export const PHONE_MIN_DIGITS = 7;
export const PHONE_MAX_DIGITS = 15;
export const ADDRESS_MIN_CHARS = 5;
export const ADDRESS_MAX_CHARS = 300;
export const NOTE_MAX_CHARS = 300;

/** The checkout form as typed; the note may be empty. */
export interface DeliveryForm {
  deliveryName: string;
  phone: string;
  address: string;
  note: string;
}

/** Digits in a phone number after an optional leading +, spaces and dashes; null if anything else is in it. */
function phoneDigits(phone: string): string | null {
  const digits = phone.replace(/^\+/, "").replace(/[ -]/g, "");
  return /^[0-9]*$/.test(digits) ? digits : null;
}

/** Field name → message for every delivery field that would be rejected; empty when all are fine. */
export function validateDelivery({
  deliveryName,
  phone,
  address,
  note,
}: DeliveryForm): FormErrors<DeliveryForm> {
  const errors: FormErrors<DeliveryForm> = {};
  const name = deliveryName.trim();
  if (!name) errors.deliveryName = "Enter the name the rider should ask for.";
  else if ([...name].length > NAME_MAX_CHARS)
    errors.deliveryName = `Keep the name under ${NAME_MAX_CHARS + 1} characters.`;

  const digits = phoneDigits(phone.trim());
  if (!phone.trim())
    errors.phone = "Enter a phone number so the rider can call you.";
  else if (
    digits === null ||
    digits.length < PHONE_MIN_DIGITS ||
    digits.length > PHONE_MAX_DIGITS
  )
    errors.phone = `Enter a phone number with ${PHONE_MIN_DIGITS} to ${PHONE_MAX_DIGITS} digits. Spaces, dashes and a leading + are fine.`;

  const addressChars = [...address.trim()].length;
  if (addressChars < ADDRESS_MIN_CHARS)
    errors.address = "Enter the house, street and area.";
  else if (addressChars > ADDRESS_MAX_CHARS)
    errors.address = `Keep the address under ${ADDRESS_MAX_CHARS + 1} characters.`;

  if ([...note.trim()].length > NOTE_MAX_CHARS)
    errors.note = `Keep the note under ${NOTE_MAX_CHARS + 1} characters.`;
  return errors;
}
