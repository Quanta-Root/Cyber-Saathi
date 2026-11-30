import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ThemeToggle } from "@/components/ThemeToggle";
import { applyTheme, readTheme, THEME_STORAGE_KEY } from "@/lib/theme";

function isDark() {
  return document.documentElement.classList.contains("dark");
}

describe("theme switch", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("applyTheme dark marks <html> dark and remembers the choice", () => {
    applyTheme("dark");

    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(readTheme()).toBe("dark");
  });

  it("applyTheme light clears the dark mark", () => {
    applyTheme("dark");
    applyTheme("light");

    expect(isDark()).toBe(false);
    expect(readTheme()).toBe("light");
  });

  it("with nothing stored, follows the device setting (light in this test env)", () => {
    expect(readTheme()).toBe("light");
  });

  it("clicking the switch turns dark mode on and off", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("switch", { name: "Switch to dark mode" });

    fireEvent.click(button);
    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    fireEvent.click(screen.getByRole("switch", { name: "Switch to light mode" }));
    expect(isDark()).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });
});
