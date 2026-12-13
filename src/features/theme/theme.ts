export const THEME_STORAGE_KEY = "fastorder.theme";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

/** The user's saved pick, or null when they never chose (or storage is blocked). */
function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  // The browser bar matches the header; its colour lives in the --color-shell token.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--color-shell").trim());
  listeners.forEach((notify) => notify());
}

export function currentTheme() {
  return document.documentElement.dataset.theme;
}

export function subscribeToTheme(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** Applies the saved theme, or follows the system setting until the user picks one. */
export function initTheme() {
  apply(savedTheme() ?? (systemDark.matches ? "dark" : "light"));
  systemDark.addEventListener("change", (event) => {
    if (!savedTheme()) apply(event.matches ? "dark" : "light");
  });
}

export function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage blocked (private mode): the pick still applies until reload.
  }
  apply(next);
}
