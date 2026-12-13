// Mirrors MenuItemFields::validate and is_allowed_image in the API
// (fast_food_server, src/features/menu/model.rs) so mistakes show beside the
// field before a round trip. The API stays the authority; change both together.

import { formatPaise } from "../../utils/money";
import type { FormErrors } from "../auth/accountRules";
import type { MenuItem } from "../menu/types";

export const NAME_MAX_CHARS = 80;
export const DESCRIPTION_MAX_CHARS = 300;
export const PRICE_MAX_PAISE = 1_000_000;
export const INGREDIENTS_MAX = 12;
export const INGREDIENT_MAX_CHARS = 40;
export const IMAGE_URL_MAX_CHARS = 500;
export const IMAGE_HOSTS = ["images.unsplash.com", "upload.wikimedia.org"];

/** The dish form as typed: every text field a string, ingredients comma-separated. */
export interface MenuItemForm {
  name: string;
  categoryId: string;
  price: string;
  description: string;
  imageUrl: string;
  ingredients: string;
  isVeg: boolean;
  soldOut: boolean;
}

/** The form's starting values: blank for a new dish, or the dish's own. */
export function formFromItem(item: MenuItem | undefined, defaultCategoryId: number | undefined): MenuItemForm {
  return {
    name: item?.name ?? "",
    categoryId: String(item?.categoryId ?? defaultCategoryId ?? ""),
    price: item ? String(item.pricePaise / 100) : "",
    description: item?.description ?? "",
    imageUrl: item?.imageUrl ?? "",
    ingredients: item?.ingredients.join(", ") ?? "",
    isVeg: item?.isVeg ?? true,
    soldOut: item?.soldOut ?? false,
  };
}

function ingredientList(text: string): string[] {
  return text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Rupees typed by a person, as integer paise; NaN when it isn't a number. */
function pricePaise(text: string): number {
  const trimmed = text.trim();
  return /^\d+(\.\d{1,2})?$/.test(trimmed) ? Math.round(Number(trimmed) * 100) : NaN;
}

/**
 * The API's exact string rule, not a URL parse: `new URL` lowercases the host
 * and drops `:443`, so it would accept links the API refuses.
 */
function isAllowedImage(url: string): boolean {
  if (!url.startsWith("https://") || [...url].length > IMAGE_URL_MAX_CHARS) return false;
  const host = url.slice("https://".length).split(/[/?#]/)[0] ?? "";
  // Rust's char::is_whitespace is the Unicode White_Space property.
  return !/\p{White_Space}/u.test(url) && IMAGE_HOSTS.includes(host);
}

/** Field name → message for every field the API would reject; empty when all are fine. */
export function validateMenuItem(form: MenuItemForm): FormErrors<MenuItemForm> {
  const errors: FormErrors<MenuItemForm> = {};
  const name = form.name.trim();
  if (!name) errors.name = "Give the dish a name.";
  else if ([...name].length > NAME_MAX_CHARS) errors.name = `Keep the name under ${NAME_MAX_CHARS + 1} characters.`;

  if (!form.categoryId) errors.categoryId = "Choose a category.";

  const price = pricePaise(form.price);
  if (Number.isNaN(price) || price < 1 || price > PRICE_MAX_PAISE)
    errors.price = `Enter a price from ${formatPaise(1)} to ${formatPaise(PRICE_MAX_PAISE)}, like 249 or 249.50.`;

  if ([...form.description.trim()].length > DESCRIPTION_MAX_CHARS)
    errors.description = `Keep the description under ${DESCRIPTION_MAX_CHARS + 1} characters.`;

  if (!isAllowedImage(form.imageUrl.trim()))
    errors.imageUrl = `Use an https photo link from ${IMAGE_HOSTS.join(" or ")}.`;

  const ingredients = ingredientList(form.ingredients);
  if (ingredients.length > INGREDIENTS_MAX || ingredients.some((item) => [...item].length > INGREDIENT_MAX_CHARS))
    errors.ingredients = `Up to ${INGREDIENTS_MAX} ingredients, each under ${INGREDIENT_MAX_CHARS + 1} characters.`;
  return errors;
}

/** The API body for a validated form. */
export function menuItemBody(form: MenuItemForm): Omit<MenuItem, "id"> {
  return {
    name: form.name.trim(),
    categoryId: Number(form.categoryId),
    pricePaise: pricePaise(form.price),
    description: form.description.trim(),
    imageUrl: form.imageUrl.trim(),
    ingredients: ingredientList(form.ingredients),
    isVeg: form.isVeg,
    soldOut: form.soldOut,
  };
}
