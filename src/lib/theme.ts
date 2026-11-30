export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "cybersaathi-theme";

/**
 * Runs before first paint so a returning visitor never sees the wrong theme flash.
 * Kept as a plain string because it is injected into the <head> of the shell.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s==="dark"||(s!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

function storageGet(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null; // private mode / blocked storage
  }
}

export function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Stored choice wins; otherwise the device's own light/dark setting. */
export function readTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = storageGet();
  if (stored === "dark" || stored === "light") return stored;
  return systemTheme();
}

export function applyTheme(theme: Theme) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // private mode / blocked storage: the switch still works for this visit
  }
}
